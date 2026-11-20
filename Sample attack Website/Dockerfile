# Golimar Store - Flask + React SPA
FROM python:3.11-slim

# Set working directory inside container
WORKDIR /app

# Copy and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy entire project (node_modules and .venv are excluded via .dockerignore)
COPY . .

# Expose port 2000
EXPOSE 2000

# Start Flask on port 2000
CMD ["python", "run.py"]