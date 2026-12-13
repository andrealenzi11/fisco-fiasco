import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { Region } from "../src/types/index.ts";
import {
  FIFTY_ERROR_MSG,
  MANDATORY_FIELD_ERROR_MSG,
  NUM_TYPE_ERROR_MSG,
  ONE_MILLION_ERROR_MSG,
  POSITIVE_ERROR_MSG,
  TEN_MILLION_ERROR_MSG,
  THREE_SIXTY_FIVE_ERROR_MSG,
  TWENTY_ERROR_MSG,
  fiscoFormSchema,
} from "../src/utils/validation.ts";

/** Same values the form uses as defaults: a fully valid submission. */
const validForm = () => ({
  ral: 30000,
  num_months: 13,
  inps_tax_rate: 9.19,
  municipal_tax_rate: 0.9,
  region: Region.LAZIO,
  dependent_work_days: 365,
  has_suitable_dependent_spouse: false,
  num_suitable_dependent_children: 0,
  brain_gain_case_flag: "no",
  other_income: 0,
  tax_credits: 0,
  pf_employee_contributions: [0],
  pf_company_contribution: 0,
  bp_daily_amount: 0,
  bp_num_days: 220,
  bp_electronic: true,
  bonus_gross_amount: 0,
  bonus_ral_previous_year: 0,
  bonus_inps_tax_rate: 9.19,
  bonus_substitute_tax_rate: 1,
  bonus_max_substitute_tax_amount: 5000,
});

type Form = ReturnType<typeof validForm>;

/** Validates `{...validForm, ...overrides}` and returns the list of errors. */
const errorsFor = async (overrides: Record<string, unknown>) => {
  try {
    await fiscoFormSchema.validate(
      { ...validForm(), ...overrides },
      { abortEarly: false },
    );
    return [];
  } catch (err) {
    return (err as { errors: string[] }).errors;
  }
};

const isValid = async (overrides: Record<string, unknown>) =>
  (await errorsFor(overrides)).length === 0;

describe("fiscoFormSchema", () => {
  test("accepts the default form values", async () => {
    const result = await fiscoFormSchema.validate(validForm());
    assert.equal(result.ral, 30000);
    assert.equal(result.region, Region.LAZIO);
  });

  test("applies defaults to optional fields when missing", async () => {
    const minimal: Partial<Form> = validForm();
    for (const key of [
      "pf_employee_contributions",
      "pf_company_contribution",
      "bonus_gross_amount",
      "bonus_ral_previous_year",
      "bonus_inps_tax_rate",
      "bonus_substitute_tax_rate",
      "bonus_max_substitute_tax_amount",
    ] as const) {
      delete minimal[key];
    }

    const result = await fiscoFormSchema.validate(minimal);

    assert.deepEqual(result.pf_employee_contributions, [0]);
    assert.equal(result.pf_company_contribution, 0);
    assert.equal(result.bonus_gross_amount, 0);
    assert.equal(result.bonus_ral_previous_year, 0);
    assert.equal(result.bonus_inps_tax_rate, 9.19);
    assert.equal(result.bonus_substitute_tax_rate, 1);
    assert.equal(result.bonus_max_substitute_tax_amount, 5000);
  });

  test("casts numeric strings to numbers", async () => {
    const result = await fiscoFormSchema.validate({
      ...validForm(),
      ral: "45000.5",
      num_months: "14",
    });
    assert.equal(result.ral, 45000.5);
    assert.equal(result.num_months, 14);
  });

  describe("required fields", () => {
    const required = [
      "ral",
      "num_months",
      "inps_tax_rate",
      "municipal_tax_rate",
      "region",
      "dependent_work_days",
      "has_suitable_dependent_spouse",
      "num_suitable_dependent_children",
      "brain_gain_case_flag",
      "other_income",
      "tax_credits",
      "bp_daily_amount",
      "bp_num_days",
      "bp_electronic",
    ];

    for (const field of required) {
      test(`${field} is mandatory`, async () => {
        const errors = await errorsFor({ [field]: undefined });
        assert.ok(
          errors.includes(MANDATORY_FIELD_ERROR_MSG),
          `${field}: ${JSON.stringify(errors)}`,
        );
      });
    }
  });

  describe("ral", () => {
    test("accepts the boundaries 0 and 10 million", async () => {
      assert.ok(await isValid({ ral: 0 }));
      assert.ok(await isValid({ ral: 10_000_000 }));
    });

    test("rejects negative values", async () => {
      assert.deepEqual(await errorsFor({ ral: -1 }), [POSITIVE_ERROR_MSG]);
    });

    test("rejects values above 10 million", async () => {
      assert.deepEqual(await errorsFor({ ral: 10_000_001 }), [
        TEN_MILLION_ERROR_MSG,
      ]);
    });

    test("rejects non numeric values", async () => {
      assert.deepEqual(await errorsFor({ ral: "abc" }), [NUM_TYPE_ERROR_MSG]);
    });
  });

  describe("num_months", () => {
    test("accepts 12 to 16", async () => {
      for (const months of [12, 13, 14, 15, 16]) {
        assert.ok(await isValid({ num_months: months }), String(months));
      }
    });

    test("rejects values outside 12-16", async () => {
      assert.deepEqual(await errorsFor({ num_months: 11 }), [
        "Questo campo deve essere almeno 12!",
      ]);
      assert.deepEqual(await errorsFor({ num_months: 17 }), [
        "Questo campo deve essere al massimo 16!",
      ]);
    });
  });

  describe("rates", () => {
    test("inps_tax_rate is limited to 0-50", async () => {
      assert.ok(await isValid({ inps_tax_rate: 0 }));
      assert.ok(await isValid({ inps_tax_rate: 50 }));
      assert.deepEqual(await errorsFor({ inps_tax_rate: 50.01 }), [
        FIFTY_ERROR_MSG,
      ]);
      assert.deepEqual(await errorsFor({ inps_tax_rate: -0.1 }), [
        POSITIVE_ERROR_MSG,
      ]);
    });

    test("municipal_tax_rate is limited to 0-2", async () => {
      assert.ok(await isValid({ municipal_tax_rate: 0 }));
      assert.ok(await isValid({ municipal_tax_rate: 2 }));
      assert.deepEqual(await errorsFor({ municipal_tax_rate: 2.1 }), [
        "Questo campo deve essere al massimo 2!",
      ]);
    });
  });

  describe("region", () => {
    test("accepts every Region enum value", async () => {
      for (const region of Object.values(Region)) {
        assert.ok(await isValid({ region }), region);
      }
    });

    test("rejects unknown regions", async () => {
      const errors = await errorsFor({ region: "Atlantide" });
      assert.equal(errors.length, 1);
      assert.match(errors[0], /region/);
    });
  });

  describe("agevolazioni", () => {
    test("dependent_work_days is limited to 0-365", async () => {
      assert.ok(await isValid({ dependent_work_days: 0 }));
      assert.ok(await isValid({ dependent_work_days: 365 }));
      assert.deepEqual(await errorsFor({ dependent_work_days: 366 }), [
        THREE_SIXTY_FIVE_ERROR_MSG,
      ]);
    });

    test("num_suitable_dependent_children is limited to 0-20", async () => {
      assert.ok(await isValid({ num_suitable_dependent_children: 20 }));
      assert.deepEqual(
        await errorsFor({ num_suitable_dependent_children: 21 }),
        [TWENTY_ERROR_MSG],
      );
    });

    test("brain_gain_case_flag only accepts the known options", async () => {
      for (const flag of ["no", "yes_no_children", "yes_with_children"]) {
        assert.ok(await isValid({ brain_gain_case_flag: flag }), flag);
      }
      assert.equal(
        (await errorsFor({ brain_gain_case_flag: "maybe" })).length,
        1,
      );
    });

    test("other_income and tax_credits are limited to 0-1 million", async () => {
      for (const field of ["other_income", "tax_credits"]) {
        assert.ok(await isValid({ [field]: 1_000_000 }), field);
        assert.deepEqual(
          await errorsFor({ [field]: 1_000_001 }),
          [ONE_MILLION_ERROR_MSG],
          field,
        );
        assert.deepEqual(
          await errorsFor({ [field]: -1 }),
          [POSITIVE_ERROR_MSG],
          field,
        );
      }
    });

    test("has_suitable_dependent_spouse must be a boolean", async () => {
      assert.ok(await isValid({ has_suitable_dependent_spouse: true }));
      assert.equal(
        (await errorsFor({ has_suitable_dependent_spouse: "perhaps" })).length,
        1,
      );
    });
  });

  describe("pension fund", () => {
    test("accepts between 0 and 5 contributions", async () => {
      assert.ok(await isValid({ pf_employee_contributions: [] }));
      assert.ok(await isValid({ pf_employee_contributions: [0] }));
      assert.ok(
        await isValid({ pf_employee_contributions: [0, 100, 200, 300, 400] }),
      );
    });

    test("rejects more than 5 contributions", async () => {
      assert.deepEqual(
        await errorsFor({ pf_employee_contributions: [1, 2, 3, 4, 5, 6] }),
        ["Possono essere inseriti al massimo 5 contributi!"],
      );
    });

    test("treats empty-string items as unset, not as errors", async () => {
      const result = await fiscoFormSchema.validate({
        ...validForm(),
        pf_employee_contributions: [100, "", undefined],
      });
      assert.deepEqual(result.pf_employee_contributions, [
        100,
        undefined,
        undefined,
      ]);
    });

    test("rejects negative or oversized contributions", async () => {
      assert.deepEqual(await errorsFor({ pf_employee_contributions: [-5] }), [
        POSITIVE_ERROR_MSG,
      ]);
      assert.deepEqual(
        await errorsFor({ pf_employee_contributions: [1_000_001] }),
        [ONE_MILLION_ERROR_MSG],
      );
    });

    test("rejects non numeric contributions", async () => {
      assert.deepEqual(await errorsFor({ pf_employee_contributions: ["x"] }), [
        NUM_TYPE_ERROR_MSG,
      ]);
    });

    test("pf_company_contribution is limited to 0-1 million", async () => {
      assert.ok(await isValid({ pf_company_contribution: 1_000_000 }));
      assert.deepEqual(
        await errorsFor({ pf_company_contribution: 1_000_001 }),
        [ONE_MILLION_ERROR_MSG],
      );
    });
  });

  describe("meal vouchers", () => {
    test("bp_daily_amount is limited to 0-20", async () => {
      assert.ok(await isValid({ bp_daily_amount: 20 }));
      assert.deepEqual(await errorsFor({ bp_daily_amount: 20.5 }), [
        TWENTY_ERROR_MSG,
      ]);
    });

    test("bp_num_days is limited to 0-365", async () => {
      assert.ok(await isValid({ bp_num_days: 365 }));
      assert.deepEqual(await errorsFor({ bp_num_days: 366 }), [
        THREE_SIXTY_FIVE_ERROR_MSG,
      ]);
    });

    test("bp_electronic must be a boolean", async () => {
      assert.ok(await isValid({ bp_electronic: false }));
      assert.equal((await errorsFor({ bp_electronic: "nope" })).length, 1);
    });
  });

  describe("bonus", () => {
    test("bonus amounts are limited to 0-10 million", async () => {
      for (const field of ["bonus_gross_amount", "bonus_ral_previous_year"]) {
        assert.ok(await isValid({ [field]: 10_000_000 }), field);
        assert.deepEqual(
          await errorsFor({ [field]: 10_000_001 }),
          [TEN_MILLION_ERROR_MSG],
          field,
        );
      }
    });

    test("bonus rates are limited to 0-50", async () => {
      for (const field of [
        "bonus_inps_tax_rate",
        "bonus_substitute_tax_rate",
      ]) {
        assert.ok(await isValid({ [field]: 50 }), field);
        assert.deepEqual(
          await errorsFor({ [field]: 51 }),
          [FIFTY_ERROR_MSG],
          field,
        );
      }
    });

    test("bonus_max_substitute_tax_amount is limited to 0-100000", async () => {
      assert.ok(await isValid({ bonus_max_substitute_tax_amount: 100_000 }));
      assert.deepEqual(
        await errorsFor({ bonus_max_substitute_tax_amount: 100_001 }),
        ["Questo campo deve essere al massimo 100.000!"],
      );
    });
  });

  test("reports one error per invalid field when abortEarly is false", async () => {
    const errors = await errorsFor({
      ral: -1,
      num_months: 99,
      bp_num_days: 999,
    });
    assert.equal(errors.length, 3);
  });
});
