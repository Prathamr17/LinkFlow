
import requests
import time

RETRYABLE_STATUS_CODES = [429, 500, 502, 503, 504]


def request_with_retry(url, max_retries=3):

    for attempt in range(max_retries + 1):

        try:
            response = requests.get(
                url,
                timeout=5
            )

            if response.status_code not in RETRYABLE_STATUS_CODES:
                response.raise_for_status()
                return response.json()

            if attempt == max_retries:
                response.raise_for_status()

        except requests.RequestException:

            if attempt == max_retries:
                raise

        wait_time = 2 ** attempt

        print(
            f"Request failed. Retrying in {wait_time} seconds..."
        )

        time.sleep(wait_time)

