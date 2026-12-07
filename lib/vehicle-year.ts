import { z } from "zod";

// Worker startup can report the Unix epoch. Read the clock during validation,
// when a request is running, instead of freezing the limit at module startup.
export const vehicleYear = z.number().int().min(1900).superRefine((year, context) => {
  const maximum = new Date().getUTCFullYear() + 2;
  if (year > maximum) {
    context.addIssue({
      code: z.ZodIssueCode.too_big,
      maximum,
      type: "number",
      inclusive: true,
      message: `Vehicle year must be ${maximum} or earlier`,
    });
  }
});
