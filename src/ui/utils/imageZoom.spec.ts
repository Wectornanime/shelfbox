import {
  applyZoom,
  clampZoom,
  clampZoomOffset,
  INITIAL_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
  panZoom,
} from "./imageZoom";

const size = { width: 400, height: 200 };

describe("clampZoom", () => {
  const sut = clampZoom;

  it("should keep values inside the zoom range", () => {
    expect(sut(0.5)).toBe(MIN_ZOOM);
    expect(sut(2)).toBe(2);
    expect(sut(10)).toBe(MAX_ZOOM);
  });
});

describe("clampZoomOffset", () => {
  const sut = clampZoomOffset;

  it("should not allow panning when the image is not zoomed", () => {
    expect(sut(100, 100, MIN_ZOOM, size)).toEqual({ x: 0, y: 0 });
  });

  it("should clamp the offset to half of the overflowing area", () => {
    expect(sut(500, -500, 2, size)).toEqual({ x: 200, y: -100 });
  });

  it("should keep offsets inside the allowed area", () => {
    expect(sut(50, -30, 2, size)).toEqual({ x: 50, y: -30 });
  });
});

describe("applyZoom", () => {
  const sut = applyZoom;

  it("should return the initial zoom when scaling around the center", () => {
    expect(sut(INITIAL_ZOOM, 2, size)).toEqual({ scale: 2, x: 0, y: 0 });
  });

  it("should keep the anchor point stable while zooming", () => {
    expect(sut(INITIAL_ZOOM, 2, size, { x: 100, y: 50 })).toEqual({
      scale: 2,
      x: -100,
      y: -50,
    });
  });

  it("should clamp the scale and the resulting offset", () => {
    expect(sut(INITIAL_ZOOM, 10, size, { x: 1000, y: 1000 })).toEqual({
      scale: MAX_ZOOM,
      x: -600,
      y: -300,
    });
  });
});

describe("panZoom", () => {
  const sut = panZoom;

  it("should move the image by the drag delta", () => {
    expect(sut({ scale: 2, x: 0, y: 0 }, { x: 40, y: -20 }, size)).toEqual({
      scale: 2,
      x: 40,
      y: -20,
    });
  });

  it("should clamp the image while dragging", () => {
    expect(sut({ scale: 2, x: 190, y: 90 }, { x: 100, y: 100 }, size)).toEqual({
      scale: 2,
      x: 200,
      y: 100,
    });
  });
});
