/** Where a role was held. LINCSSA sits under FACSA, which sits under COHACSA. */
export type Level = "department" | "faculty" | "college" | "union";

export type TenureStatus = "elect" | "serving" | "former";

export type Person = {
  slug: string;
  /** Full legal name as it should appear on the record, e.g. "Oluwole Shalom". */
  name: string;
  /** Title used before the name, e.g. "Comr." or "Rt. Hon. Comr." */
  honorific?: string;
  /** Popular name or alias, e.g. "AQG". */
  alias?: string;
  /** Path under /public, e.g. "/photos/oluwole-shalom.jpg". */
  photo?: string;
  bio?: string;
};

export type Tenure = {
  person: string; // Person.slug
  role: string;
  level: Level;
  /** Academic sessions served, e.g. ["2023/2024"]. Empty when not yet confirmed. */
  sessions: string[];
  status: TenureStatus;
  note?: string;
  /** Seniority of the office (1 = most senior). Falls back to the built-in order when absent. */
  rank?: number;
};

export type Recognition = {
  person: string;
  citation: string;
};

export type Milestone = {
  title: string;
  description: string;
  session?: string;
  people: string[];
};

export type Session = {
  label: string;
  isCurrent: boolean;
};

/** A person together with every role they have held. */
export type PersonRecord = Person & {
  tenures: Tenure[];
  recognitions: Recognition[];
};
