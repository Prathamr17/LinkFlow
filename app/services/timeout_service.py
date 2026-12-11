
import requests


def request_with_timeout(url, timeout=(3, 2)):

    try:

        response = requests.get(
            url,
            timeout=timeout
        )

        response.raise_for_status()

        return response.json()

    except requests.exceptions.ConnectTimeout:
        print("Connection timeout occurred.")

    except requests.exceptions.ReadTimeout:
        print("Server took too long to respond.")

    except requests.exceptions.RequestException as e:
        print("Request failed:", e)

    return None
