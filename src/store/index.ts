import { configureStore } from "@reduxjs/toolkit"

import { filtersReducer } from "./filters-slice"
import { uiReducer } from "./ui-slice"

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    filters: filtersReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
