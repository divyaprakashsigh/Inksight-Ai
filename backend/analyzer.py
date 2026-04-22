import cv2
import numpy as np


class HandwritingAnalyzer:

    def __init__(self):
        self.stroke_var_threshold = 15.0
        self.entropy_threshold = 4.5
        self.edge_sharpness_threshold = 0.45

    def load_image(self, image_path):
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Could not load image: {image_path}")
        return img

    def calculate_stroke_width_variation(self, gray):
        _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
        dist_transform = cv2.distanceTransform(binary, cv2.DIST_L2, 5)
        foreground_distances = dist_transform[binary > 0]

        if len(foreground_distances) == 0:
            return 0.0

        mean_width = np.mean(foreground_distances)
        std_width = np.std(foreground_distances)

        if mean_width == 0:
            return 0.0

        variation = (std_width / mean_width) * 100

        contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        if len(contours) > 2:
            areas = [cv2.contourArea(c) for c in contours if cv2.contourArea(c) > 10]
            if len(areas) > 2:
                area_variation = np.std(areas) / (np.mean(areas) + 1e-6) * 100
                variation = (variation * 0.7) + (min(area_variation, 100) * 0.3)

        return round(variation, 2)

    def calculate_texture_entropy(self, gray):
        binary = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY_INV, 11, 2
        )

        kernel = np.ones((5, 5), np.uint8)
        dilated = cv2.dilate(binary, kernel, iterations=3)

        text_region = gray.copy()
        text_region[dilated == 0] = 0

        non_zero = text_region[text_region > 0]

        if len(non_zero) == 0:
            return 0.0

        histogram, _ = np.histogram(non_zero, bins=256, range=(0, 256))
        histogram = histogram[histogram > 0]
        probabilities = histogram / histogram.sum()
        entropy = -np.sum(probabilities * np.log2(probabilities + 1e-10))

        laplacian = cv2.Laplacian(gray, cv2.CV_64F)
        lap_var = laplacian.var()

        texture_score = entropy * 0.6 + min(np.log(lap_var + 1) / 2, 4) * 0.4

        return round(texture_score, 2)

    def calculate_edge_sharpness(self, gray):
        blurred = cv2.GaussianBlur(gray, (3, 3), 0)

        edges_tight = cv2.Canny(blurred, 100, 200)
        edges_loose = cv2.Canny(blurred, 50, 100)

        tight_count = np.count_nonzero(edges_tight)
        loose_count = np.count_nonzero(edges_loose)

        if loose_count == 0:
            return 0.0

        sharpness_ratio = tight_count / loose_count

        sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
        sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
        angles = np.arctan2(sobely, sobelx)
        angle_mask = edges_loose > 0

        if np.count_nonzero(angle_mask) > 0:
            edge_angles = angles[angle_mask]
            angle_std = np.std(edge_angles)
            angle_factor = min(angle_std / 1.5, 1.0)
            sharpness_ratio = sharpness_ratio * (1 - angle_factor * 0.3)

        return round(sharpness_ratio, 4)

    def generate_details(self, stroke_var, entropy, edge_sharp):
        details = []

        if stroke_var > self.stroke_var_threshold:
            details.append(
                "Stroke width variation: " + str(round(stroke_var, 1)) + "% - Natural variation detected"
            )
        else:
            details.append(
                "Stroke width variation: " + str(round(stroke_var, 1)) + "% - Suspiciously uniform"
            )

        if entropy > self.entropy_threshold:
            details.append(
                "Ink texture entropy: " + str(round(entropy, 2)) + " - Natural paper grain present"
            )
        else:
            details.append(
                "Ink texture entropy: " + str(round(entropy, 2)) + " - Clean digital pattern"
            )

        if edge_sharp > self.edge_sharpness_threshold:
            details.append(
                "Edge sharpness ratio: " + str(round(edge_sharp, 3)) + " - Crisp digital edges detected"
            )
        else:
            details.append(
                "Edge sharpness ratio: " + str(round(edge_sharp, 3)) + " - Organic soft edges"
            )

        return details

    def analyze(self, image_path):
        img = self.load_image(image_path)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        stroke_var = float(self.calculate_stroke_width_variation(gray))
        entropy = float(self.calculate_texture_entropy(gray))
        edge_sharp = float(self.calculate_edge_sharpness(gray))

        score = 0.0

        if stroke_var > self.stroke_var_threshold:
            score += 0.4
        else:
            score += max(0, (stroke_var / self.stroke_var_threshold) * 0.4)

        if entropy > self.entropy_threshold:
            score += 0.35
        else:
            score += max(0, (entropy / self.entropy_threshold) * 0.35)

        if edge_sharp < self.edge_sharpness_threshold:
            score += 0.25
        else:
            score += max(0, (1 - edge_sharp) * 0.25)

        confidence = float(max(0.05, min(0.99, score)))

        prediction = "real" if confidence >= 0.5 else "ai_generated"

        display_confidence = confidence if prediction == "real" else (1 - confidence)
        display_confidence = float(max(0.55, min(0.99, display_confidence)))

        details = self.generate_details(stroke_var, entropy, edge_sharp)

        return {
            "prediction": prediction,
            "confidence": round(display_confidence, 2),
            "details": details,
            "metrics": {
                "stroke_variance": round(stroke_var, 2),
                "texture_entropy": round(entropy, 2),
                "edge_sharpness": round(edge_sharp, 4)
            }
        }


if __name__ == "__main__":
    analyzer = HandwritingAnalyzer()
    print("HandwritingAnalyzer loaded successfully!")