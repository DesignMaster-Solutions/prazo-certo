// The actions Prazo Certo shares with other agent sites through its action bridge
// (agentify-website linking.md, "Share reads"). The bridge loads this module in a hidden
// frame on this origin, with no page: each call runs the site's own Page on a fresh store.
import { Page } from "../app.js";
import { registerActions as registerPageActions } from "../site-actions.js";

/**
 * Shares the deadline engine with every agent site, as reads.
 *
 * Owner's decision: both reads return only public calendar
 * rules (CPC, CPP, Lei 11.419, CNJ recess, holidays) and nothing a visitor typed on this
 * page, so callerOrigins is EVERY_SITE. No write is shared.
 */
class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    const page = new Map();
    registerPageActions({ register: (a) => page.set(a.name, a) });
    actions.register(BridgeActions.computeDeadlineAction(page.get("compute_deadline")));
    actions.register(BridgeActions.readStateAction(page.get("get_site_state")));
  }

  static computeDeadlineAction(own) {
    return {
      name: own.name,
      description: own.description.replace(" and show it on the page", "") +
        " Pure calculation for another site's visitor: changes nothing here.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: own.inputSchema,
      execute: (args) => new Page().computeDeadline(args),
    };
  }

  static readStateAction(own) {
    return {
      name: own.name,
      description: "Read the states and the court calendars (with their cities) this site supports. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: own.inputSchema,
      execute: () => {
        const { supportedStates, supportedCourts } = new Page().getState();
        return { supportedStates, supportedCourts };
      },
    };
  }
}

export const registerActions = BridgeActions.registerActions;
