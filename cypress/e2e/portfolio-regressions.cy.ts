import { assertPublishedBlogLinks, assertScrolledToPageBottom, publishedBlogPaths } from "../support/portfolio";

// Content checks and targeted regressions run once, outside the viewport matrix.
describe("static content and navigation regressions", () => {
  it("returns to the homepage when the brand is clicked from the blog index", () => {
    cy.visit("/blog/");
    cy.get("a[aria-label='STEGI56 home']").click();

    cy.location("pathname", { timeout: 10_000 }).should("eq", "/");
    cy.location("hash").should("eq", "#home");
  });

  it("exports every published blog route", () => {
    publishedBlogPaths().then((paths) => {
      cy.visit("/blog/");
      assertPublishedBlogLinks(paths);

      paths.forEach((path) => {
        cy.visit(path);
        cy.location("pathname").should("eq", path);
        cy.get("main h1").should("be.visible");
        cy.reload();
        cy.location("pathname").should("eq", path);
        cy.get("main h1").should("be.visible");
      });
    });
  });

  it("exports a useful 404 page", () => {
    cy.visit("/blog/not-a-blog/", { failOnStatusCode: false });
    cy.contains("h3", "This page has gone bananas").should("be.visible");
    cy.get("img[alt*='confused monkey']").should("be.visible");

    cy.visit("/missing-page/", { failOnStatusCode: false });
    cy.contains("h3", "This page has gone bananas").should("be.visible");
    cy.get("img[alt*='confused monkey']").should("be.visible");
    cy.contains("a", "Return home").should("have.attr", "href", "/");
  });

  it("uses consistent human-entered blog dates", () => {
    cy.visit("/blog/");
    cy.get(".blog-date").each(($date) => {
      expect($date.text().trim()).to.match(/^(0[1-9]|[12]\d|3[01])-(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)-\d{4}$/);
    });
  });
});

describe("mobile refresh regressions", { viewportWidth: 412, viewportHeight: 924 }, () => {
  it("reserves project photo space before lazy loading so scrolling targets stay put", () => {
    cy.visit("/");
    cy.get("#projects img[alt$=' demonstration']").should("have.length.greaterThan", 0).each(($photo) => {
      const photo = $photo[0] as HTMLImageElement;
      expect(photo.complete && photo.naturalWidth > 0, `${photo.alt} is still waiting to lazy load`).to.equal(false);
      const bounds = photo.getBoundingClientRect();
      const declaredRatio = Number(photo.getAttribute("height")) / Number(photo.getAttribute("width"));
      expect(declaredRatio, `${photo.alt} declares its intrinsic size`).to.be.greaterThan(0);
      expect(bounds.height, `${photo.alt} reserved height`).to.be.closeTo(bounds.width * declaredRatio, 1);
    });
  });

  it("reaches the contact section from a fresh mobile page", () => {
    const scrollPositions: number[] = [];
    cy.visit("/");
    cy.window().then((appWindow) => {
      appWindow.addEventListener("scroll", () => scrollPositions.push(appWindow.scrollY));
    });
    cy.contains("a", "Contact").click();
    cy.location("hash").should("eq", "#contact");
    assertScrolledToPageBottom();
    cy.then(() => {
      const distinctPositions = new Set(scrollPositions.map(Math.round));
      expect(distinctPositions.size, "smooth scroll positions").to.be.greaterThan(2);
    });

    cy.reload(true);
    cy.location("hash").should("eq", "#contact");
    assertScrolledToPageBottom();
  });

  it("covers the mobile viewport with the background after refresh", () => {
    cy.visit("/");
    assertBackgroundGrid(10, 16);
    assertBackgroundCoverage();
    cy.reload(true);
    assertBackgroundGrid(10, 16);
    assertBackgroundCoverage();
  });
});

function assertBackgroundCoverage() {
  cy.window().then((appWindow) => {
    cy.get("canvas").should(($canvas) => {
      const canvas = $canvas[0] as HTMLCanvasElement;
      const bounds = canvas.getBoundingClientRect();
      expect(bounds.left).to.equal(0);
      expect(bounds.top).to.equal(0);
      expect(Math.round(bounds.right)).to.equal(appWindow.innerWidth);
      expect(Math.round(bounds.bottom)).to.equal(appWindow.innerHeight);

      const context = canvas.getContext("2d");
      expect(context, "canvas context").not.to.equal(null);
      const rightEdgePixel = context!.getImageData(canvas.width - 2, Math.floor(canvas.height / 2), 1, 1).data;
      expect(rightEdgePixel[3], "right edge pixel alpha").to.be.greaterThan(0);
    });
  });
}

function assertBackgroundGrid(cols: number, rows: number) {
  cy.get("canvas")
    .should("have.attr", "data-low-poly-cols", String(cols))
    .and("have.attr", "data-low-poly-rows", String(rows));
}
