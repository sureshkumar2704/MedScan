FROM python:3.11-slim

# Install system deps for pytesseract + pyzbar
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
     tesseract-ocr \
     libzbar0 \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py ./

ENV PORT=8000
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
