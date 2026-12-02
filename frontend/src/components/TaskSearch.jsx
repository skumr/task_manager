import { useState } from 'react'

const emptyFilters = { title: '', description: '', status: ''}

export default function TaskSearch({ onSearch }) {
    const [filters, setFilters] = useState(emptyFilters)

    const handleChange = (e) => {
        const { name, value } = e.target
        setFilters((prev) => ({ ...prev, [name]: value}))
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        onSearch(filters)
    }

    const handleClear = () => {
        setFilters(emptyFilters)
        onSearch(emptyFilters)
    }

    return (
        <form className="search-form" onSubmit={handleSubmit}>
            <input 
                name="title" 
                value={filters.title}
                onChange={handleChange}
                placeholder="Title"
            />
            <input
                name="description"
                value={filters.description}
                onChange={handleChange}
                placeholder="Description"
            />
            <select
                name="status"
                value={filters.status}
                onChange={handleChange}
            >
                <option value="">Any status</option>
                <option value="TO_DO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
            </select>
            <button type="submit">Search</button>
            <button type="button" className="button-secondary" onClick={handleClear}>Clear</button>
        </form>
    )
}