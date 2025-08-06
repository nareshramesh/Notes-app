import { useEffect, useState } from "react"

export default function Todo() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [todos, setTodos] = useState([]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(true);

    // Edit state
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");

    const apiUrl = "http://localhost:8000";
    
    // Fetch todos on component mount
    useEffect(() => {
        const fetchTodos = async () => {
            try {
                setLoading(true);
                const response = await fetch(`${apiUrl}/todos`);
                
                if (!response.ok) {
                    throw new Error('Failed to fetch todos');
                }
                
                const data = await response.json();
                setTodos(data);
            } catch (err) {
                setError(err.message);
                console.error("Fetch error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchTodos();
    }, []);

    const handleSubmit = async () => {
        setError("");
        if (!title.trim() || !description.trim()) {
            setError("Both title and description are required");
            return;
        }

        try {
            const response = await fetch(`${apiUrl}/todos`, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ title, description })
            });

            if (!response.ok) {
                throw new Error('Failed to create todo');
            }

            const newTodo = await response.json();
            setTodos([...todos, newTodo]);
            setTitle("");
            setDescription("");
            setMessage("Item added successfully");
            setTimeout(() => setMessage(""), 3000);
        } catch (err) {
            setError(err.message);
            console.error("Submit error:", err);
        }
    };

    const handleEdit = (item) => {
        setEditId(item._id); 
        setEditTitle(item.title); 
        setEditDescription(item.description);
    };

    const handleUpdate = () => {
        setError("");
        // Validate inputs
        if (!editTitle.trim() || !editDescription.trim()) {
            setError("Both title and description are required");
            return;
        }

        fetch(apiUrl + "/todos/" + editId, {
            method: "PUT",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                title: editTitle, 
                description: editDescription 
            })
        })
        .then((res) => {
            if (!res.ok) {
                throw new Error("Unable to update Todo item");
            }
            return res.json();
        })
        .then((updatedTodo) => {
            // Update the todo in the list
            const updatedTodos = todos.map((item) => 
                item._id === editId ? updatedTodo : item
            );
            setTodos(updatedTodos);
            setEditId(null);
            setMessage("Item updated successfully");
            setTimeout(() => setMessage(""), 3000);
        })
        .catch((err) => {
            setError(err.message);
        });
    };

    const handleEditCancel = () => {
        setEditId(null);
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            fetch(apiUrl + '/todos/' + id, {
                method: "DELETE"
            })
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Unable to delete Todo item");
                }
                // Remove the deleted todo from the list
                const updatedTodos = todos.filter((item) => item._id !== id);
                setTodos(updatedTodos);
                setMessage("Item deleted successfully");
                setTimeout(() => setMessage(""), 3000);
            })
            .catch((err) => {
                setError(err.message);
            });
        }
    };

    return (
        <div className="container mt-4">
            <div className="row p-3 bg-success text-light rounded">
                <h1>ToDo Project with MERN stack</h1>
            </div>
            
            {/* Add Item Section */}
            <div className="row mt-4 p-3 border rounded">
                <h3>Add Item</h3>
                {message && <div className="alert alert-success">{message}</div>}
                {error && <div className="alert alert-danger">{error}</div>}
                <div className="form-group d-flex gap-2">
                    <input 
                        placeholder="Title" 
                        onChange={(e) => setTitle(e.target.value)} 
                        value={title} 
                        className="form-control" 
                        type="text" 
                    />
                    <input 
                        placeholder="Description" 
                        onChange={(e) => setDescription(e.target.value)} 
                        value={description} 
                        className="form-control" 
                        type="text" 
                    />
                    <button className="btn btn-dark" onClick={handleSubmit}>
                        Submit
                    </button>
                </div>
            </div>
            
            {/* Tasks Section */}
            <div className="row mt-4">
                <h3>Tasks</h3>
                {todos.length === 0 ? (
                    <div className="alert alert-info">No tasks found. Add a task to get started!</div>
                ) : (
                    <div className="col-md-8">
                        <ul className="list-group">
                            {todos.map((item) => (
                                <li key={item._id} className="list-group-item d-flex justify-content-between align-items-center my-2">
                                    <div className="d-flex flex-column flex-grow-1 me-3">
                                        {editId !== item._id ? (
                                            <>
                                                <span className="fw-bold">{item.title}</span>
                                                <span className="text-muted">{item.description}</span>
                                            </>
                                        ) : (
                                            <div className="d-flex gap-2 w-100">
                                                <input 
                                                    placeholder="Title" 
                                                    onChange={(e) => setEditTitle(e.target.value)} 
                                                    value={editTitle} 
                                                    className="form-control" 
                                                    type="text" 
                                                />
                                                <input 
                                                    placeholder="Description" 
                                                    onChange={(e) => setEditDescription(e.target.value)} 
                                                    value={editDescription} 
                                                    className="form-control" 
                                                    type="text" 
                                                />
                                            </div>
                                        )}
                                    </div>
                                    <div className="d-flex gap-2">
                                        {editId !== item._id ? (
                                            <>
                                                <button 
                                                    className="btn btn-warning" 
                                                    onClick={() => handleEdit(item)}
                                                >
                                                    Edit
                                                </button>
                                                <button 
                                                    className="btn btn-danger" 
                                                    onClick={() => handleDelete(item._id)}
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button 
                                                    className="btn btn-success" 
                                                    onClick={handleUpdate}
                                                >
                                                    Save
                                                </button>
                                                <button 
                                                    className="btn btn-secondary" 
                                                    onClick={handleEditCancel}
                                                >
                                                    Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}