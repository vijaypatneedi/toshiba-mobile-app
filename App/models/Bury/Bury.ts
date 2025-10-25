export default {
    namespace: 'Bury',
    state: {
      
    },
    reducers: {
      updateState(state, {payload}) {
        return {
          ...state,
          ...payload,
        };
      },
    },
    effects: {
     
    },
    subscriptions: {},
  };
  