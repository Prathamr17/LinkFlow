
# 1. Use an official Python image
FROM python:3.12-slim

# 2. Set working directory
WORKDIR /app

# 3. Copy dependency list
COPY requirements.txt .

# 4. Install dependencies
RUN pip install --no-cache-dir -i https://mirrors.aliyun.com/pypi/simple/ --trusted-host mirrors.aliyun.com -r requirements.txt

# 5. Copy application source code
COPY . .

# 6. Expose application port
EXPOSE 8000

# 7. Start FastAPI application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
