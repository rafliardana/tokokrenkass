from playwright.sync_api import Page, expect, sync_playwright
import time

def verify_footer(page: Page, url: str, name: str):
    print(f"Navigating to {url}")
    page.goto(url)

    # Wait for footer to be visible
    footer = page.locator("footer")
    expect(footer).to_be_visible()

    # Wait a bit for JS to load data (Firebase fetch)
    # We can't easily wait for a specific text change if we don't know the exact DB value,
    # but we can wait for the footerStoreName element to be present and visible.
    store_name = page.locator("#footerStoreName")
    expect(store_name).to_be_visible()

    # Scroll to footer
    store_name.scroll_into_view_if_needed()
    time.sleep(2) # Give a moment for any dynamic update

    # Screenshot
    screenshot_path = f"/home/jules/verification/{name}_footer.png"
    page.screenshot(path=screenshot_path)
    print(f"Screenshot saved to {screenshot_path}")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            verify_footer(page, "http://localhost:8000/index.html", "index")
            verify_footer(page, "http://localhost:8000/cart.html", "cart")
            verify_footer(page, "http://localhost:8000/riwayatbeli.html", "riwayatbeli")
        finally:
            browser.close()
