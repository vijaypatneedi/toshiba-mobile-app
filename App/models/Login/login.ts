
  export default {
      namespace: 'Login',
      state: {
        isLogin:false,
        loginLoading:false,
        registerLogin:true,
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
    