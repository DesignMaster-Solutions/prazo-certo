// Registers Prazo Certo's operations with the agent runtime (agentify-website step 4).
// Every action wraps App.page, the same object the form calls: no calendar rule lives here.
import { App } from "./app.js";
import { STATE } from "./deadline.js";
import { COURTS } from "./courts.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.computeDeadlineAction());
    actions.register(SiteActions.explainSkippedDaysAction());
  }

  static readStateAction() {
    return {
      name: "get_site_state",
      description: "Read the states and the court calendars (with their cities) this site supports and the latest deadline shown on the page (query, due date, skipped days). Call it before answering about a deadline the visitor already computed on the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static computeDeadlineAction() {
    return {
      name: "compute_deadline",
      description: "Compute a Brazilian court deadline with the site's calendar engine (CPC art. 219 business days, art. 224 start rule, Lei 11.419 art. 4 for electronic publication, CNJ recess 20 Dec - 20 Jan, national and state holidays, and the 2027 closed days of TJSP, TRT2 and TRF3) and show it on the page. Call it whenever the visitor gives a publication or availability date and a number of days; never compute a date yourself. Pass court and city whenever the visitor names them. Returns the due date, every skipped day with its reason, and in elsewhere the other São Paulo courts or cities where the same period ends on another day, or ok false with a reason and the field to fix.",
      // Reversible: it only replaces the result shown on the page.
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["madeAvailable", "days"],
        properties: {
          madeAvailable: { type: "string", format: "date", description: "Date the act was made available in the electronic court gazette (DJe), YYYY-MM-DD." },
          days: { type: "integer", minimum: 1, maximum: 365, description: "Length of the deadline in days, as the law or the order says." },
          counting: { type: "string", enum: ["business", "calendar"], description: "business = civil procedure (CPC art. 219); calendar = criminal procedure (CPP), with the end moved to the next business day." },
          uf: { type: "string", enum: ["", ...Object.keys(STATE)], description: "Court state for state holidays, or empty for national holidays only." },
          court: { type: "string", enum: ["", ...Object.keys(COURTS)], description: "Court whose own closed days in 2027 apply: TJSP = São Paulo state court, TRT2 = labour court of greater São Paulo and Santos, TRF3 = federal courts in the state of São Paulo (its Mato Grosso do Sul courts are not covered). Empty when the court is another one or unknown." },
          city: { type: "string", enum: ["", ...new Set(Object.values(COURTS).flatMap((c) => Object.keys(c.cities)))], description: "City where the court sits, for municipal holidays; needs court. For TJSP and TRF3 only São Paulo (the capital) is covered. Empty when unknown." },
        },
      },
      execute: (args) => App.page.computeDeadline(args),
    };
  }

  static explainSkippedDaysAction() {
    return {
      name: "explain_skipped_days",
      description: "List the days that did not count in the latest deadline, grouped by reason (weekend, recess, holiday). Call it after compute_deadline when the visitor asks why the date is so late.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.explainSkippedDays(),
    };
  }
}

export const registerActions = SiteActions.registerActions;
