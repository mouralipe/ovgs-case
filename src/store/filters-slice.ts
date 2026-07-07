import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { OrderStatus } from "@/types"

export type MonitoringFilters = {
  status?: OrderStatus
  clienteId?: string
  transporteId?: string
  data?: string
}

const initialState: MonitoringFilters = {}

const filtersSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<MonitoringFilters>>) => ({
      ...state,
      ...action.payload,
    }),
    resetFilters: () => initialState,
  },
})

export const { setFilters, resetFilters } = filtersSlice.actions
export const filtersReducer = filtersSlice.reducer
