import {
  Checkbox,
  CheckboxGroup,
  FieldError,
  Input,
  Label,
  Radio,
  RadioGroup,
  TextField,
} from "@heroui/react";
import type { Question } from "../types/quiz";
import { answerSchema } from "../schema/quiz";
import OrderOptions from "./OrderOptions";
import MatchOptions from "./MatchOptions";

export type AnswerValue = number | string | boolean | number[];

export interface AnswerI {
  type: Question["type"];
  questionId: number;
  answer: AnswerValue;
}

interface OptionsProps {
  type?: Question["type"];
  questionId: string | number;
  options?: Question["options"];
  value?: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

const letter = (i: number) => String.fromCharCode(i + 65);
const optionBox = "w-full text-left bg-background px-3 py-2 rounded-xl";

const radioControl = (
  <Radio.Control className="rounded-full border border-background-secondary">
    <Radio.Indicator className="before:rounded-full" />
  </Radio.Control>
);

function Options({
  type,
  questionId,
  options = [],
  value,
  onChange,
}: OptionsProps) {
  if (!type) return null;

  if (type === "single_choice") {
    return (
      <div className="space-y-2 mt-4">
        <p className="font-huninn uppercase text-xs">Options</p>
        <RadioGroup
          aria-label={`question-${questionId}`}
          name={`q-${questionId}`}
          value={typeof value === "number" ? String(value) : ""}
          onChange={(v) => onChange(Number(v))}
          className="flex flex-col gap-2"
        >
          {options.map((item, index) => (
            <Radio key={item.id} value={String(item.id)} className="m-0 flex-1">
              <Radio.Content className="flex flex-row items-center gap-2 w-full">
                {radioControl}
                <div className={optionBox}>
                  {letter(index)}. {item.option}
                </div>
              </Radio.Content>
            </Radio>
          ))}
        </RadioGroup>
      </div>
    );
  }

  if (type === "multiple_choice") {
    return (
      <div className="space-y-2 mt-4">
        <p className="font-huninn uppercase text-xs">Options</p>
        <CheckboxGroup
          aria-label={`question-${questionId}`}
          name={`q-${questionId}`}
          value={Array.isArray(value) ? value.map(String) : []}
          onChange={(v) => onChange(v.map(Number))}
          className="flex flex-col gap-2"
        >
          {options.map((item, index) => (
            <Checkbox
              key={item.id}
              value={String(item.id)}
              className="m-0 flex-1"
            >
              <Checkbox.Content className="flex flex-row items-center gap-2 w-full">
                <Checkbox.Control className="border border-background-secondary">
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <div className={optionBox}>
                  {letter(index)}. {item.option}
                </div>
              </Checkbox.Content>
            </Checkbox>
          ))}
        </CheckboxGroup>
      </div>
    );
  }

  if (type === "true_false") {
    return (
      <div className="space-y-2 mt-4">
        <p className="font-huninn uppercase text-xs">Options</p>
        <RadioGroup
          aria-label={`question-${questionId}`}
          name={`q-${questionId}`}
          value={typeof value === "boolean" ? String(value) : ""}
          onChange={(v) => onChange(v === "true")}
          className="flex flex-col gap-2"
        >
          {["true", "false"].map((item, index) => (
            <Radio key={item} value={item} className="m-0 flex-1">
              <Radio.Content className="flex flex-row items-center gap-2 w-full">
                {radioControl}
                <div className={optionBox}>
                  {letter(index)}. {item === "true" ? "True" : "False"}
                </div>
              </Radio.Content>
            </Radio>
          ))}
        </RadioGroup>
      </div>
    );
  }

  if (type === "fill") {
    return (
      <TextField
        name={`q-${questionId}`}
        value={typeof value === "string" ? value : ""}
        onChange={onChange}
        className="mt-4"
        validate={(v) => {
          const result = answerSchema.safeParse(v);
          return result.success ? null : result.error.issues[0]?.message;
        }}
      >
        <Label className="font-huninn uppercase text-xs">Answer</Label>
        <Input placeholder="Your answer here" />
        <FieldError />
      </TextField>
    );
  }

  if (type === "order") {
    return (
      <div className="space-y-2 mt-4">
        <div className="flex items-center justify-between gap-4">
          <p className="font-huninn uppercase text-xs">Options</p>
          <p className="text-muted font-huninn uppercase text-xs">
            Drag to arrange
          </p>
        </div>
        <OrderOptions
          options={options}
          value={Array.isArray(value) ? value : undefined}
          onChange={onChange}
        />
      </div>
    );
  }

  if (type === "match") {
    return (
      <div className="space-y-2 mt-4">
        <div className="flex items-center justify-between gap-4">
          <p className="font-huninn uppercase text-xs">Options</p>
          <p className="text-muted font-huninn uppercase text-xs">
            Drag to match pairs
          </p>
        </div>
        <MatchOptions
          options={options}
          value={Array.isArray(value) ? value : undefined}
          onChange={onChange}
        />
      </div>
    );
  }

  return null;
}

export default Options;
