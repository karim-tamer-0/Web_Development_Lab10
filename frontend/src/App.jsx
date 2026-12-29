import { useState, useEffect } from "react";
import "./index.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const initialForm = {
  title: "",
  description: "",
  instructor: "",
  price: 0,
  category: "Web Development",
  enrolledStudents: 0,
};

export default function App() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch courses (used after create, update, and delete)
  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_URL}/api/courses`);

      if (!res.ok) {
        throw new Error("Failed to fetch courses");
      }

      const data = await res.json();
      setCourses(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  // Initial fetch
  useEffect(() => {
    let ignore = false;

    const loadCourses = async () => {
      setLoading(true);

      try {
        const res = await fetch(`${API_URL}/api/courses`);

        if (!res.ok) {
          throw new Error("Failed to fetch courses");
        }

        const data = await res.json();

        if (!ignore) {
          setCourses(data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadCourses();

    return () => {
      ignore = true;
    };
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "enrolledStudents"
          ? Number(value)
          : value,
    }));
  };

  // Create or update course
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const url = editingId
      ? `${API_URL}/api/courses/${editingId}`
      : `${API_URL}/api/courses`;

    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Request failed");
      }

      setForm(initialForm);
      setEditingId(null);

      await fetchCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit course
  const handleEdit = (course) => {
    setEditingId(course._id);

    setForm({
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      price: course.price ?? 0,
      category: course.category || "Web Development",
      enrolledStudents: course.enrolledStudents ?? 0,
    });
  };

  // Delete course
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete course");
      }

      await fetchCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1>Course Management</h1>

      {error && <div className="error">{error}</div>}

      <form className="card" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Course" : "Add New Course"}</h2>

        <input
          name="title"
          placeholder="Course Title"
          value={form.title}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Course Description"
          value={form.description}
          onChange={handleChange}
          required
        />

        <input
          name="instructor"
          placeholder="Instructor Name"
          value={form.instructor}
          onChange={handleChange}
          required
        />

        <div className="row">
          <input
            name="price"
            type="number"
            min="0"
            placeholder="Price ($)"
            value={form.price}
            onChange={handleChange}
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="Web Development">Web Development</option>
            <option value="Design">Design</option>
            <option value="Marketing">Marketing</option>
          </select>

          <input
            name="enrolledStudents"
            type="number"
            min="0"
            placeholder="Enrolled"
            value={form.enrolledStudents}
            onChange={handleChange}
          />
        </div>

        <div className="actions">
          <button type="submit">
            {editingId ? "Update Course" : "Create Course"}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setEditingId(null);
                setForm(initialForm);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2>Courses ({courses.length})</h2>

      {loading && <p>Loading...</p>}

      <div className="grid">
        {courses.map((course) => (
          <div className="card" key={course._id}>
            <span className="badge">
              {course.category || "Uncategorized"}
            </span>

            <h3>{course.title}</h3>

            <p>{course.description}</p>

            <p className="meta">
              <strong>Instructor:</strong> {course.instructor}
              <br />
              <strong>Price:</strong> ${course.price ?? 0} |{" "}
              <strong>Enrolled:</strong> {course.enrolledStudents ?? 0}
            </p>

            <div className="actions">
              <button onClick={() => handleEdit(course)}>
                Edit
              </button>

              <button
                className="danger"
                onClick={() => handleDelete(course._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
