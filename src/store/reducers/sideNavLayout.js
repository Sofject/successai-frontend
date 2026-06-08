import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  navMenuOpen: false
}

const sideNavLayout = createSlice({
  name: 'sideNavLayout',
  initialState,
  reducers: {
    toggleNavMenu: (state) => {
      state.navMenuOpen = !state.navMenuOpen
    },
    setNavMenuOpen: (state, action) => {
      state.navMenuOpen = action.payload
    }
  }
})

export const { toggleNavMenu, setNavMenuOpen } = sideNavLayout.actions
export default sideNavLayout.reducer
