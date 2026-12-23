
export type TheoryStep = {
  id: string;
  type: "theory";
  title: string;
  text: string;
  visual?: string;
};

export type ChoiceStep = {
  id: string;
  type: "choice";
  question: string;
  options: string[];
  correct: number;
  hint: string;
  visual?: string;
};

export type PaintStep = {
  id: string;
  type: "paint";
  question: string;
  segments: number;
  need: number;
  hint: string;
};

export type FillStep = {
  id: string;
  type: "fill";
  question: string;
  fields: {
    label: string;
    answer: string;
  }[];
  hint: string;
};

export type Step =
  | TheoryStep
  | ChoiceStep
  | PaintStep
  | FillStep;
 
