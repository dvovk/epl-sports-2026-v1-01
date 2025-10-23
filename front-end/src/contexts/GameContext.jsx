import { createContext, useContext, useMemo, useState } from 'react'

const GameContext = createContext(null)

export const useGame = () => {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}

export const GameProvider = ({ children }) => {
  const [selectedGame, setSelectedGame] = useState(null)

  const value = useMemo(() => ({
    selectedGame,
    setSelectedGame,
  }), [selectedGame])

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  )
}
