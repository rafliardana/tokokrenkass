from playwright.sync_api import sync_playwright, expect

def verify_search(page):
    # Go to the homepage
    page.goto("http://localhost:8080/index.html")

    # Wait for the search input to be visible
    search_input = page.locator("#searchInput")
    expect(search_input).to_be_visible()

    # Type something in the search input to ensure no errors are thrown
    search_input.fill("test search")

    # Wait a bit to ensure debounce logic doesn't crash anything
    page.wait_for_timeout(1000)

    # Take a screenshot
    page.screenshot(path="verification/search_verified.png")
    print("Screenshot saved to verification/search_verified.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            verify_search(page)
        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()
