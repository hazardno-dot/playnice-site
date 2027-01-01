import { announcementDuration } from "./announcementTiming";

test.each([85, 60, 50])("constant speed %i px/s regardless of content length", speed => {
  for (const width of [1200, 3000, 6000, 12000]) {
    const duration = announcementDuration(width, speed);
    expect(width / 2 / duration).toBeCloseTo(speed);
  }
  expect(announcementDuration(6000, speed)).toBeCloseTo(2 * announcementDuration(3000, speed));
});
test("smaller viewport speed presets yield longer cycles at equal width", () => {
  expect(announcementDuration(4000, 50)).toBeGreaterThan(announcementDuration(4000, 60));
  expect(announcementDuration(4000, 60)).toBeGreaterThan(announcementDuration(4000, 85));
});
test.each([[0,85],[-1,85],[NaN,85],[1000,0],[1000,Infinity]])("invalid measurement preserves CSS fallback", (width,speed) => {
  expect(announcementDuration(width,speed)).toBeNull();
});
