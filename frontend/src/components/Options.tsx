import { useEffect, useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { move } from "@dnd-kit/helpers";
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
import { GripVertical } from "lucide-react";
import type { Question } from "../types/quiz";
import { answerSchema } from "../schema/quiz";

export type AnswerValue = string | string[] | Record<string, string>;

interface OptionsProps {
  type?: Question["type"];
  questionId: number | string;
  options?: Question["options"];
  value?: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

const letter = (i: number) => String.fromCharCode(i + 65);
const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

const optionBox = "w-full text-left bg-background px-3 py-2 rounded-xl";

function SortableRow({
  id,
  index,
  label,
}: {
  id: string;
  index: number;
  label: string;
}) {
  const { ref, isDragging } = useSortable({ id, index });
  return (
    <div
      ref={ref}
      className={`flex items-center gap-2 ${isDragging ? "opacity-60" : ""}`}
    >
      <GripVertical size={16} className="text-muted cursor-grab" />
      <div className={optionBox}>{label}</div>
    </div>
  );
}

function OrderOptions({
  options,
  value,
  onChange,
}: {
  options: Question["options"];
  value?: string[];
  onChange: (v: string[]) => void;
}) {
  // Options are stored in correct order, so shuffle once for the taker.
  const [initial] = useState(() => shuffle(options.map((o) => o.id.toString())));
  const order = value?.length ? value : initial;

  useEffect(() => {
    if (!value?.length) onChange(initial);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <DragDropProvider onDragEnd={(event) => onChange(move(order, event))}>
      <div className="flex flex-col gap-2">
        {order.map((id, index) => (
          <SortableRow
            key={id}
            id={id}
            index={index}
            label={options.find((o) => o.id.toString() === id)?.option ?? ""}
          />
        ))}
      </div>
    </DragDropProvider>
  );
}

function Options({ type, questionId, options, value, onChange }: OptionsProps) {
  const [rightOrder] = useState(() =>
    shuffle((options ?? []).filter((_, i) => i % 2 === 1)),
  );

  if (!type) return null;

  if (type === "single_choice" && options) {
    return (
      <div className="space-y-2 mt-4">
        <p className="font-huninn uppercase text-xs">Options</p>
        <RadioGroup
          aria-label={`question-${questionId}`}
          name={`q-${questionId}`}
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
          isRequired
          className="flex flex-col gap-2"
        >
          {options.map((item, index) => (
            <Radio
              key={item.id}
              value={item.id.toString()}
              className="m-0 flex-1"
            >
              <Radio.Content className="flex flex-row items-center gap-2 w-full">
                <Radio.Control className="rounded-full border border-background-secondary">
                  <Radio.Indicator className="before:rounded-full" />
                </Radio.Control>
                <div className={optionBox}>
                  {letter(index)}. {item.option}
                </div>
              </Radio.Content>
            </Radio>
          ))}
          <FieldError />
        </RadioGroup>
      </div>
    );
  }

  if (type === "multiple_choice" && options) {
    return (
      <div className="space-y-2 mt-4">
        <p className="font-huninn uppercase text-xs">Options</p>
        <CheckboxGroup
          aria-label={`question-${questionId}`}
          name={`q-${questionId}`}
          value={Array.isArray(value) ? value : []}
          onChange={onChange}
          className="flex flex-col gap-2"
        >
          {options.map((item, index) => (
            <Checkbox
              key={item.id}
              value={item.id.toString()}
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
    const items = options?.length
      ? options.map((o) => ({ id: o.id.toString(), label: o.option }))
      : [
          { id: "true", label: "True" },
          { id: "false", label: "False" },
        ];
    return (
      <div className="space-y-2 mt-4">
        <p className="font-huninn uppercase text-xs">Options</p>
        <RadioGroup
          aria-label={`question-${questionId}`}
          name={`q-${questionId}`}
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
          isRequired
          className="flex flex-col gap-2"
        >
          {items.map((item, index) => (
            <Radio key={item.id} value={item.id} className="m-0 flex-1">
              <Radio.Content className="flex flex-row items-center gap-2 w-full">
                <Radio.Control className="rounded-full border border-background-secondary">
                  <Radio.Indicator className="before:rounded-full" />
                </Radio.Control>
                <div className={optionBox}>
                  {letter(index)}. {item.label}
                </div>
              </Radio.Content>
            </Radio>
          ))}
          <FieldError />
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
        validate={(v) => {
          const result = answerSchema.safeParse(v);
          return result.success ? null : result.error.issues[0]?.message;
        }}
      >
        <Label className="text-muted text-xs">Answer</Label>
        <Input placeholder="Your answer here" />
        <FieldError />
      </TextField>
    );
  }

  if (type === "order" && options) {
    return (
      <div className="space-y-2 mt-4">
        <p className="font-huninn uppercase text-xs">Drag to arrange</p>
        <OrderOptions
          options={options}
          value={Array.isArray(value) ? value : undefined}
          onChange={onChange}
        />
      </div>
    );
  }

  if (type === "match" && options) {
    const lefts = options.filter((_, i) => i % 2 === 0);
    const matches =
      value && !Array.isArray(value) && typeof value === "object" ? value : {};

    return (
      <div className="space-y-2 mt-4">
        <p className="font-huninn uppercase text-xs">Match the pairs</p>
        <div className="grid sm:grid-cols-2 gap-2 items-center">
          {lefts.map((left) => (
            <div key={left.id} className="contents">
              <div className={optionBox}>{left.option}</div>
              <select
                aria-label={`Match for ${left.option}`}
                value={matches[left.id] ?? ""}
                onChange={(e) =>
                  onChange({ ...matches, [left.id]: e.target.value })
                }
                className={`${optionBox} border border-background-secondary`}
              >
                <option value="" disabled>
                  Select match
                </option>
                {rightOrder.map((r) => (
                  <option key={r.id} value={r.id.toString()}>
                    {r.option}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

export default Options;