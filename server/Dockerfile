FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py director.py limits.py ./
CMD ["uvicorn", "app:app", "--host", "127.0.0.1", "--port", "8000", "--no-access-log"]
