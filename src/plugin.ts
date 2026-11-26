import streamDeck from "@elgato/streamdeck";
import { SampleDialAction } from "./actions/sample-dial.js";
import { SampleKeyAction } from "./actions/sample-key.js";

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new SampleKeyAction());
streamDeck.actions.registerAction(new SampleDialAction());

streamDeck.connect();
