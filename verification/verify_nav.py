from playwright.sync_api import sync_playwright, expect
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Set viewport to typical desktop
        page = browser.new_page(viewport={'width': 1280, 'height': 800})

        # Navigate to local server
        page.goto("http://localhost:8080/index.html")

        # Wait for CardNav to appear
        nav = page.locator("#cardNav")
        expect(nav).to_be_visible()

        # Take initial screenshot (collapsed)
        page.screenshot(path="verification/nav_collapsed.png")
        print("Collapsed screenshot taken.")

        # Click Hamburger
        hamburger = page.locator("#navHamburger")
        hamburger.click()

        # Wait for animation (approx 1s for safety)
        time.sleep(1)

        # Take expanded screenshot
        page.screenshot(path="verification/nav_expanded.png")
        print("Expanded screenshot taken.")

        browser.close()

if __name__ == "__main__":
    run()
