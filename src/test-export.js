// test-export.js
import { graphReducer } from './reducer.js';
import { initialState } from './state.js';
import * as actions from './actions.js';
import { stateToJSON } from './export.js';

let state = initialState;
const dispatch = (action) => { state = graphReducer(state, action); return action; };

// tags
const bg = dispatch(actions.addTag('bg'));
const char = dispatch(actions.addTag('char'));
const anim = dispatch(actions.addTag('anim'));
const text = dispatch(actions.addTag('text'));

const tagId = (a) => a.payload.id;

// stage_1_intro
const intro = dispatch(actions.addBlock('stage_1_intro', { x: 0, y: 0 }));
const introId = intro.payload.id;

const s1 = dispatch(actions.addStep(introId));
dispatch(actions.setField(introId, s1.payload.stepId, tagId(bg), 'background'));
dispatch(actions.setField(introId, s1.payload.stepId, tagId(char), 'character'));
dispatch(actions.setField(introId, s1.payload.stepId, tagId(anim), 'slide-in'));
dispatch(actions.setField(introId, s1.payload.stepId, tagId(text), 'Welcome, traveler. Your journey begins here.'));

const s2 = dispatch(actions.addStep(introId));
dispatch(actions.setField(introId, s2.payload.stepId, tagId(bg), 'background'));
dispatch(actions.setField(introId, s2.payload.stepId, tagId(char), 'character'));
dispatch(actions.setField(introId, s2.payload.stepId, tagId(text), 'Choose your path.'));
const c1 = dispatch(actions.addChoice(introId, s2.payload.stepId));
dispatch(actions.updateChoice(introId, s2.payload.stepId, c1.payload.choiceId, { label: 'Go Left', next: 'stage_1_left' }));
const c2 = dispatch(actions.addChoice(introId, s2.payload.stepId));
dispatch(actions.updateChoice(introId, s2.payload.stepId, c2.payload.choiceId, { label: 'Go Right', next: 'stage_1_right' }));

console.log(JSON.stringify(stateToJSON(state), null, 2));