import React, { useState, useEffect, useRef } from 'react'
import {
  Box,
  IconButton
} from '@mui/material'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import toast from 'react-hot-toast'

import PipelineColumn from './PipelineColumn'
import { useChangeLabelMutation } from 'src/services/leads-service'
import { useReorderPipelineStagesMutation } from 'src/services/dealpipeline-crm-service'

const PipelineBoard = ({
  columns,
  onUserCardClick,
  onMenuOpen,
  onAddDeal,
  updateDealInPipelineData,
  loadingColumns,
  selectedPipeline,
  onColumnOrderChange
}) => {
  const [availableHeight, setAvailableHeight] = useState(window.innerHeight)
  const scrollContainerRef = useRef(null)
  const [localColumns, setLocalColumns] = useState(columns)
  const [columnOrder, setColumnOrder] = useState(Object.keys(columns || {}))
  // eslint-disable-next-line no-unused-vars
  const [originalColumnOrder, setOriginalColumnOrder] = useState([])
  const [showLeft, setShowLeft] = useState(false)
  const [showRight, setShowRight] = useState(false)

  const [changeLabel] = useChangeLabelMutation()
  const [reorderPipelineStages] = useReorderPipelineStagesMutation()

  useEffect(() => {
    setLocalColumns(columns)
  }, [columns])

  useEffect(() => {
    const updateHeight = () => {
      const header = document.querySelector('.header')
      const headerHeight = header ? header.offsetHeight : 150
      setAvailableHeight(window.innerHeight - headerHeight)
    }
    updateHeight()
    window.addEventListener('resize', updateHeight)
    return () => window.removeEventListener('resize', updateHeight)
  }, [])

  useEffect(() => {
    const sorted = Object.entries(columns || {})
      .sort(([, a], [, b]) => (a.order ?? 0) - (b.order ?? 0))
      .map(([key]) => key)

    setColumnOrder(sorted)
    setOriginalColumnOrder(sorted)
  }, [columns])

  const updateArrows = () => {
    const container = scrollContainerRef.current
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container
      setShowLeft(scrollLeft > 0)
      setShowRight(scrollLeft < scrollWidth - clientWidth - 1)
    }
  }

  useEffect(() => {
    const timeout = setTimeout(() => {
      updateArrows()
    }, 100) // allow DOM to settle after re-render

    return () => clearTimeout(timeout)
  }, [availableHeight, localColumns, columnOrder])

  const findUserByDraggableId = (columns, draggableId) => {
    for (const columnKey in columns) {
      const column = columns[columnKey]
      for (const card of column.cards) {
        if (card.id === draggableId) {
          return card
        }
      }
    }
    return null
  }

  const handleCardDragEnd = async (result) => {
    const { source, destination, draggableId } = result
    if (!destination) return

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) { return }

    // Store the original state before making changes
    const originalColumns = JSON.parse(JSON.stringify(localColumns))

    // Update local state optimistically
    const newColumns = { ...localColumns }
    const sourceCards = Array.from(newColumns[source.droppableId].cards)
    const destinationCards = Array.from(newColumns[destination.droppableId].cards)
    const [movedCard] = sourceCards.splice(source.index, 1)
    destinationCards.splice(destination.index, 0, movedCard)
    newColumns[source.droppableId].cards = sourceCards
    newColumns[destination.droppableId].cards = destinationCards

    setLocalColumns(newColumns)

    try {
      await handleLabelChange(source.droppableId, destination.droppableId, draggableId)
      // Success - The backend update worked, so we leave the UI as is
    } catch (error) {
      // Revert UI changes on failure
      setLocalColumns(originalColumns)
      toast.error('Failed to update. Changes have been reverted.')
    }
  }

  const handleLabelChange = async (oldLabel, newLabel, userId) => {
    const user = findUserByDraggableId(columns, userId)
    if (!user) {
      throw new Error('User not found')
    }

    // eslint-disable-next-line no-useless-catch
    try {
      const data = {
        leadCampaignId: user?.id,
        newLabel,
        oldLabel,
        isDealPipelineUser: user?.isDealPipelineUser || user?.addedFromDealPipeline || false
      }

      const response = await changeLabel(data).unwrap()
      if (response) {
        updateDealInPipelineData({
          type: 'move',
          deal: user,
          oldColumnId: oldLabel,
          newColumnId: newLabel
        })
        return response
      } else {
        throw new Error('Issue in updating label')
      }
    } catch (error) {
      throw error // Re-throw the error to trigger reversion
    }
  }

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -300, behavior: 'smooth' })
    }
  }

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 300, behavior: 'smooth' })
    }
  }

  const handleDragEnd = async (result) => {
    const { source, destination, type } = result

    if (!destination) return

    if (type === 'column') {
      if (source.index === destination.index) return

      // Store original order before updating
      const originalOrder = [...columnOrder]

      // Update local state optimistically
      const newOrder = Array.from(columnOrder)
      const [moved] = newOrder.splice(source.index, 1)
      newOrder.splice(destination.index, 0, moved)
      setColumnOrder(newOrder)

      if (selectedPipeline?.type === 'custom') {
        onColumnOrderChange(newOrder)
        try {
          await reorderPipelineStages({
            pipelineId: selectedPipeline.id,
            orderedStageIds: newOrder
          })
          // Success - no need to revert
        } catch (err) {
          // Revert to original order on failure
          setColumnOrder(originalOrder)
          toast.error('Failed to reorder columns. Changes have been reverted.')
        }
      }
    } else {
      handleCardDragEnd(result)
    }
  }

  return (
    <Box sx={{ position: 'relative', width: '100%', overflow: 'visible', height: '100%' }}>
      {showLeft && (
        <IconButton
          onClick={scrollLeft}
          sx={{
            position: 'absolute',
            top: '50%',
            left: 0,
            transform: 'translate(0, -50%)',
            zIndex: 1000,
            backgroundColor: 'rgba(0,0,0,0.5)',
            color: '#fff',
            opacity: 0.3,
            transition: 'opacity 0.3s ease',
            '&:hover': { opacity: 1, backgroundColor: 'rgba(0,0,0,0.7)' }
          }}
        >
          <ChevronLeftIcon />
        </IconButton>
      )}
      {showRight && (
        <IconButton
          onClick={scrollRight}
          sx={{
            position: 'absolute',
            top: '50%',
            right: 0,
            transform: 'translate(0, -50%)',
            zIndex: 1000,
            backgroundColor: 'rgba(0,0,0,0.5)',
            color: '#fff',
            opacity: 0.3,
            transition: 'opacity 0.3s ease',
            '&:hover': { opacity: 1, backgroundColor: 'rgba(0,0,0,0.7)' }
          }}
        >
          <ChevronRightIcon />
        </IconButton>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId='columns' direction='horizontal' type='column'>
          {(provided) => (
            <Box
              ref={(node) => {
                scrollContainerRef.current = node
                provided.innerRef(node)
              }}
              {...provided.droppableProps}
              onScroll={updateArrows}
              sx={{
                display: 'flex',
                flexGrow: 1,
                overflowX: 'auto',
                overflowY: 'hidden',
                gap: '8px',
                height: `${availableHeight + 50}px`,
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
                '-ms-overflow-style': 'none'
              }}
            >
              {columnOrder
                .filter((columnId) => localColumns[columnId])
                .map((columnId, index) => {
                  const column = localColumns[columnId]
                  return (
                    <Draggable
                      draggableId={columnId}
                      index={index}
                      key={columnId}
                      isDragDisabled={selectedPipeline?.type !== 'custom'}
                    >
                      {(provided) => (
                        <Box
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          sx={{ minWidth: 320, maxWidth: 320, flexShrink: 0 }}
                        >
                          <PipelineColumn
                            key={columnId}
                            column={column}
                            columnId={columnId}
                            onUserCardClick={onUserCardClick}
                            onMenuOpen={onMenuOpen}
                            availableHeight={availableHeight}
                            onAddDeal={onAddDeal}
                            isLoading={!!loadingColumns[columnId]}
                            selectedPipeline={selectedPipeline}
                          />
                        </Box>
                      )}
                    </Draggable>
                  )
                })}
              {provided.placeholder}
            </Box>
          )}
        </Droppable>
      </DragDropContext>
    </Box>
  )
}

export default PipelineBoard
