import os
import uuid
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from database import init_db, save_scan, get_recent_scans
from analyzer import HandwritingAnalyzer

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])

# Config
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "static", "uploads")
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "bmp", "tiff", "webp"}
MAX_CONTENT_LENGTH = 10 * 1024 * 1024  # 10MB max

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_LENGTH

# Initialize
analyzer = HandwritingAnalyzer()
init_db()


def allowed_file(filename):
    return "." in filename and \
           filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "app": "InkSight AI",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "POST /analyze": "Upload and analyze an image",
            "GET /history": "Get recent scan history",
            "GET /uploads/<filename>": "Get uploaded image"
        }
    })


@app.route("/analyze", methods=["POST"])
def analyze():
    # Check if file exists in request
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    if not allowed_file(file.filename):
        return jsonify({
            "error": f"File type not allowed. Use: {', '.join(ALLOWED_EXTENSIONS)}"
        }), 400

    try:
        # Generate unique filename
        original_filename = secure_filename(file.filename)
        extension = original_filename.rsplit(".", 1)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}.{extension}"

        # Save file
        filepath = os.path.join(app.config["UPLOAD_FOLDER"], unique_filename)
        file.save(filepath)

        # Analyze the image
        result = analyzer.analyze(filepath)

        # Save to database
        scan_id = save_scan(
            filename=unique_filename,
            original_filename=original_filename,
            prediction=result["prediction"],
            confidence=result["confidence"],
            stroke_variance=result["metrics"]["stroke_variance"],
            texture_entropy=result["metrics"]["texture_entropy"],
            edge_sharpness=result["metrics"]["edge_sharpness"],
            details="|".join(result["details"])
        )

        # Build response
        response = {
            "id": scan_id,
            "filename": unique_filename,
            "original_filename": original_filename,
            "prediction": result["prediction"],
            "confidence": result["confidence"],
            "details": result["details"],
            "metrics": result["metrics"],
            "image_url": f"/uploads/{unique_filename}"
        }

        return jsonify(response), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/history", methods=["GET"])
def history():
    try:
        scans = get_recent_scans(limit=5)

        # Convert details string back to list
        for scan in scans:
            if scan["details"]:
                scan["details"] = scan["details"].split("|")
            else:
                scan["details"] = []
            scan["image_url"] = f"/uploads/{scan['filename']}"

        return jsonify(scans), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/uploads/<filename>", methods=["GET"])
def get_upload(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


if __name__ == "__main__":
    print("\n=================================")
    print("  InkSight AI Backend Running")
    print("  http://localhost:5000")
    print("=================================\n")
    app.run(debug=True, port=5000)