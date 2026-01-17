from playwright.sync_api import Page, expect, sync_playwright
import time

def verify_size_selection(page: Page):
    print("Navigating to index.html")
    page.goto("http://localhost:8000/index.html")

    # Wait for products to load
    print("Waiting for products...")
    page.wait_for_selector(".product-card-item", timeout=10000)

    # Find a product with size buttons
    # We look for .size-btn
    size_btn = page.locator(".size-btn").first
    if size_btn.count() == 0:
        print("No size buttons found. Ensure products with sizes are loaded.")
        return

    print("Clicking size button...")
    # Scroll into view
    size_btn.scroll_into_view_if_needed()
    size_btn.click()

    # Wait a moment for transition
    time.sleep(0.5)

    # Take screenshot
    screenshot_path = "/home/jules/verification/size_selection_verified.png"
    page.screenshot(path=screenshot_path)
    print(f"Screenshot saved to {screenshot_path}")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Use mobile viewport to simulate mobile
        context = browser.new_context(viewport={"width": 375, "height": 667}, is_mobile=True, has_touch=True)
        page = context.new_page()
        try:
            verify_size_selection(page)
        finally:
            browser.close()
