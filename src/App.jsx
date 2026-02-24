import { useState, useEffect, useRef } from 'react'

const STORAGE_KEY = 'todo-app-tasks'

function loadTasks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

const FILTERS = [
  { key: 'all', label: 'すべて' },
  { key: 'active', label: '未完了' },
  { key: 'done', label: '完了済み' },
]

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('all')
  const [newTaskId, setNewTaskId] = useState(null)
  const inputRef = useRef(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    if (newTaskId !== null) {
      const timer = setTimeout(() => setNewTaskId(null), 350)
      return () => clearTimeout(timer)
    }
  }, [newTaskId])

  const canAdd = input.trim() !== ''

  const addTask = () => {
    const text = input.trim()
    if (text === '') return
    const id = Date.now()
    setTasks([...tasks, { id, text, done: false }])
    setNewTaskId(id)
    setInput('')
    if (inputRef.current) {
      inputRef.current.value = ''
      inputRef.current.focus()
    }
  }

  const toggleTask = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id))
  }

  const completeAll = () => {
    setTasks(tasks.map((t) => ({ ...t, done: true })))
  }

  const clearDone = () => {
    setTasks(tasks.filter((t) => !t.done))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && canAdd) addTask()
  }

  const doneCount = tasks.filter((t) => t.done).length
  const hasUndone = tasks.length > 0 && doneCount < tasks.length
  const hasDone = doneCount > 0

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.done
    if (filter === 'done') return t.done
    return true
  })

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6"
      style={{ background: 'linear-gradient(135deg, #e6f4f9, #f5fbff)' }}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-6 sm:p-8"
        style={{
          background: '#ffffff',
          border: '1px solid rgba(0, 123, 167, 0.08)',
          boxShadow: '0 8px 32px rgba(0, 73, 116, 0.15)',
        }}
      >
        {/* Header */}
        <div className="mb-6">
          <h1
            className="text-2xl sm:text-3xl font-bold mb-1"
            style={{ color: '#123b50' }}
          >
            ToDo App
          </h1>
          <p style={{ color: '#5e7a8a' }} className="text-sm">
            Medical Horizon タスク管理
          </p>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mb-6">
          <div
            className="flex-1 rounded-xl px-4 py-3 text-center"
            style={{
              background: 'rgba(0, 160, 176, 0.06)',
              border: '1px solid rgba(0, 134, 179, 0.12)',
            }}
          >
            <p className="text-2xl font-bold" style={{ color: '#00a0b0' }}>
              {tasks.length}
            </p>
            <p className="text-xs" style={{ color: '#6c8b9a' }}>
              全体
            </p>
          </div>
          <div
            className="flex-1 rounded-xl px-4 py-3 text-center"
            style={{
              background: 'rgba(23, 201, 100, 0.06)',
              border: '1px solid rgba(23, 201, 100, 0.12)',
            }}
          >
            <p className="text-2xl font-bold" style={{ color: '#17c964' }}>
              {doneCount}
            </p>
            <p className="text-xs" style={{ color: '#6c8b9a' }}>
              完了
            </p>
          </div>
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-4">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="タスクを入力..."
            className="flex-1 rounded-xl px-4 py-3 text-sm outline-none transition-all"
            style={{
              background: '#f3fbfe',
              border: '1px solid rgba(0, 134, 179, 0.12)',
              color: '#123b50',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#00a0b0'
              e.target.style.boxShadow = '0 0 0 3px rgba(0, 160, 176, 0.15)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(0, 134, 179, 0.12)'
              e.target.style.boxShadow = 'none'
            }}
          />
          <button
            onClick={addTask}
            disabled={!canAdd}
            className="rounded-xl px-5 py-3 text-sm font-semibold text-white transition-all"
            style={{
              background: canAdd
                ? 'linear-gradient(135deg, #00a0b0, #00b8c4)'
                : '#c8d8df',
              cursor: canAdd ? 'pointer' : 'not-allowed',
              boxShadow: canAdd ? '0 4px 12px rgba(0, 160, 176, 0.4)' : 'none',
            }}
          >
            追加
          </button>
        </div>

        {/* Filter + Bulk Actions */}
        {tasks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {/* Filter Tabs */}
            <div
              className="flex rounded-lg overflow-hidden"
              style={{ border: '1px solid rgba(0, 134, 179, 0.12)' }}
            >
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className="px-3 py-1.5 text-xs font-medium transition-all"
                  style={{
                    background:
                      filter === f.key
                        ? 'linear-gradient(135deg, #00a0b0, #00b8c4)'
                        : 'transparent',
                    color: filter === f.key ? '#ffffff' : '#6c8b9a',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex-1" />

            {/* Bulk Actions */}
            {hasUndone && (
              <button
                onClick={completeAll}
                className="px-3 py-1.5 text-xs font-medium rounded-lg transition-all"
                style={{
                  color: '#00a0b0',
                  background: 'rgba(0, 160, 176, 0.06)',
                  border: '1px solid rgba(0, 134, 179, 0.12)',
                }}
              >
                すべて完了
              </button>
            )}
            {hasDone && (
              <button
                onClick={clearDone}
                className="px-3 py-1.5 text-xs font-medium rounded-lg transition-all"
                style={{
                  color: '#e53e3e',
                  background: 'rgba(229, 62, 62, 0.06)',
                  border: '1px solid rgba(229, 62, 62, 0.12)',
                }}
              >
                完了を削除
              </button>
            )}
          </div>
        )}

        {/* Task List */}
        {tasks.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-3xl mb-2">📝</p>
            <p style={{ color: '#8ca2af' }} className="text-sm">
              タスクはまだありません
            </p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-10">
            <p style={{ color: '#8ca2af' }} className="text-sm">
              該当するタスクはありません
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200${
                  task.id === newTaskId ? ' animate-task-in' : ''
                }`}
                style={{
                  background: task.done ? '#f0f4f6' : '#ffffff',
                  border: task.done
                    ? '1px solid #e2e8ec'
                    : '1px solid rgba(0, 123, 167, 0.08)',
                }}
                onMouseEnter={(e) => {
                  if (!task.done) {
                    e.currentTarget.style.boxShadow =
                      '0 4px 16px rgba(0, 73, 116, 0.1)'
                    e.currentTarget.style.transform = 'translateY(-1px)'
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'none'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleTask(task.id)}
                  className="shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors"
                  style={{
                    borderColor: task.done ? '#17c964' : '#b0c4ce',
                    background: task.done ? '#17c964' : 'transparent',
                  }}
                >
                  {task.done && (
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 12 12"
                      fill="none"
                    >
                      <path
                        d="M2 6L5 9L10 3"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>

                {/* Task Text */}
                <span
                  onClick={() => toggleTask(task.id)}
                  className="flex-1 cursor-pointer text-sm transition-colors"
                  style={{
                    color: task.done ? '#8ca2af' : '#123b50',
                    textDecoration: task.done ? 'line-through' : 'none',
                  }}
                >
                  {task.text}
                </span>

                {/* Delete Button */}
                <button
                  onClick={() => deleteTask(task.id)}
                  className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm transition-all"
                  style={{ color: '#b0c4ce' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#e53e3e'
                    e.currentTarget.style.background = 'rgba(229, 62, 62, 0.08)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#b0c4ce'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default App
