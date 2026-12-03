import { computeResult } from "./specialtyQuiz";

describe("computeResult", () => {
  it("returns the specialty picked most often", () => {
    expect(computeResult(["bloc", "urgences", "bloc", "pediatrie", "bloc", "urgences"])).toBe("bloc");
  });
  it("breaks ties with the specialty chosen first", () => {
    expect(computeResult(["psychiatrie", "urgences", "urgences", "psychiatrie"])).toBe("psychiatrie");
  });
});
