
import React, { useEffect, useState } from "react";
import defaultImg from "./assets/movie.webp";

export default function Movie() {

  let [items, setItems] = useState([]);
  let [search, setSearch] = useState('');
  let [original, setOriginal] = useState([]);
  let [genre, setGenre] = useState('');
  let [showPopup, setShowPopup] = useState(false);
  let [newMovie, setNewMovie] = useState({ title: '', year: '', cast: '', genres: '', thumbnail: '' });
  let [editIndex, setEditIndex] = useState(null);
  let [isEdit, setIsEdit] = useState(false);
  let [errorMsg, setErrorMsg] = useState(""); 

  useEffect(() => {
    let stored = localStorage.getItem("movies");

    if (stored) {
      stored = JSON.parse(stored);
      setItems(stored);
      setOriginal(stored);
    } else {
      fetchData();
    }
  }, []);

  async function fetchData() {
    let res = await fetch('https://raw.githubusercontent.com/prust/wikipedia-movie-data/master/movies.json');
    let data = await res.json();
    data = data.slice(0, 300);

    setItems(data);
    setOriginal(data);
    localStorage.setItem("movies", JSON.stringify(data));
  }

  function saveToLocalStorage(data) {
    localStorage.setItem("movies", JSON.stringify(data));
  }

  function handleSearch(e) {
    let value = e.target.value;
    setSearch(value);

    let filteredTitleSearch = original.filter((i) =>
      i.title.toLowerCase().includes(value.toLowerCase())
    );
    setItems(filteredTitleSearch);
  }

  function handleGenre(e) {
    let value = e.target.value;
    setGenre(value);

    if (value === '') {
      setItems(original);
      return;
    }

    let filteredGenre = original.filter((i) => i.genres.includes(value));
    setItems(filteredGenre);
  }

  function handleMovie(e) {
    setNewMovie((n) => {
      return { ...n, [e.target.name]: e.target.value };
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

   
    if (
      newMovie.title.trim() === "" ||
      newMovie.year === "" ||
      newMovie.cast.trim() === "" ||
      newMovie.genres.trim() === "" ||
      newMovie.thumbnail.trim() === ""
    ) {
      setErrorMsg("All input fields are mandatory!");
      return;
    }
   

    setErrorMsg(""); 

    let movieToSave = {
      title: newMovie.title,
      year: Number(newMovie.year),
      cast: newMovie.cast.split(",").map(i => i.trim()),
      genres: newMovie.genres.split(",").map(i => i.trim()),
      thumbnail: newMovie.thumbnail
    };

    let updatedItems = [...items];

    if (isEdit) {
      updatedItems[editIndex] = movieToSave;
    } else {
      updatedItems.push(movieToSave);
    }

    setItems(updatedItems);
    setOriginal(updatedItems);
    saveToLocalStorage(updatedItems);

    setNewMovie({ title: '', year: '', cast: '', genres: '', thumbnail: '' });
    setShowPopup(false);
    setIsEdit(false);
    setErrorMsg("");
  }

  function handleEdit(index) {
    setIsEdit(true);
    setEditIndex(index);

    let movie = items[index];
    setNewMovie({
      title: movie.title,
      year: movie.year,
      cast: movie.cast.join(", "),
      genres: movie.genres.join(", "),
      thumbnail: movie.thumbnail
    });

    setShowPopup(true);
  }

  function handleDelete(index) {
    const updatedItems = items.filter((e, i) => i !== index);
    setItems(updatedItems);

    const updatedOriginal = original.filter((e, i) => i !== index);
    setOriginal(updatedOriginal);

    saveToLocalStorage(updatedItems);
  }

  return (
    <>
      <nav className="navbar navbar-dark bg-dark">
        <div className="container-fluid">
          <a href="#" className="navbar-brand text-white mx-auto">Movie Mania</a>
        </div>
      </nav>

      <section className="container-fluid mt-5">
        <input type='text'
          value={search}
          onChange={handleSearch}
          placeholder="Search Title..."
        />

        <select className="ms-5" value={genre} onChange={handleGenre}>
          <option value=''>---Select Genre---</option>
          <option value='Silent'>Silent</option>
          <option value='Short'>Short</option>
          <option value='Documentary'>Documentary</option>
          <option value='Comedy'>Comedy</option>
          <option value='Fantasy'>Fantasy</option>
          <option value='Western'>Western</option>
          <option value='Crime'>Crime</option>
          <option value='Romance'>Romance</option>
          <option value='Drama'>Drama</option>
          <option value='Adventure'>Adventure</option>
          <option value='Action'>Action</option>
          <option value='Animated'>Animated</option>
          <option value='Historical'>Historical</option>
          <option value='Biography'>Biography</option>
          <option value='Horror'>Horror</option>
        </select>

        <button className="btn btn-me ms-5 bg-danger text-white"
          onClick={() => { setShowPopup(true); setErrorMsg(""); }}>
          Add New Movie
        </button>

        {
          showPopup && (
            <div className="mt-2 popupstyle_overlay">
              <div className="popupstyle_box">

                <h4 className="text-center">
                  <u>{isEdit ? "Edit Movie" : "Add New Movie"}</u>
                </h4>
                
                {errorMsg && (
                  <p className="text-danger text-center mt-2">
                    {errorMsg}
                  </p>
                )}

                <form onSubmit={handleSubmit}>
                  <input type='text'
                    className='mt-3 form-control'
                    name='title'
                    placeholder="Enter Title"
                    value={newMovie.title}
                    onChange={handleMovie}
                  />

                  <input type='number'
                    className="mt-3 form-control"
                    name='year'
                    placeholder="Enter Year"
                    value={newMovie.year}
                    onChange={handleMovie}
                  />

                  <input type='text'
                    className="mt-3 form-control"
                    name='cast'
                    placeholder="Enter Cast"
                    value={newMovie.cast}
                    onChange={handleMovie}
                  />

                  <input type='text'
                    className="mt-3 form-control"
                    name='genres'
                    placeholder="Enter Genres"
                    value={newMovie.genres}
                    onChange={handleMovie}
                  />

                  <input type='text'
                    className="mt-3 form-control"
                    name='thumbnail'
                    placeholder="Enter Thumbnail URL"
                    value={newMovie.thumbnail}
                    onChange={handleMovie}
                  />

                  <div className="text-center">
                    <input type='submit'
                      className="btn btn-me mt-4 bg-success text-white"
                      value={isEdit ? "Save Changes" : "Add Movie"}
                    />
                  </div>
                </form>
              </div>
            </div>
          )
        }

        <div className="row mt-4 container-fluid">
          <table className="table table-bordered text-center">
            <thead className="table-warning">
              <tr>
                <th>Title</th>
                <th>Year</th>
                <th>Cast</th>
                <th>Genres</th>
                <th>Thumbnail</th>
                <th>Edit</th>
                <th>Delete</th>
              </tr>
            </thead>

            <tbody>
              {
                items.map((e, index) => {
                  return (
                    <tr key={index} className="align-middle">
                      <td>{e.title}</td>
                      <td>{e.year}</td>
                      <td>{e.cast.join(", ")}</td>
                      <td>{e.genres.join(", ")}</td>

                      <td>
                        <img
                          src={e.thumbnail || defaultImg}
                          alt=''
                          className="img-fluid"
                          height={100}
                          width={100}
                        />
                      </td>

                      <td>
                        <button className="btn btn-warning btn-sm text-white"
                          onClick={() => handleEdit(index)}>
                          Edit
                        </button>
                      </td>

                      <td>
                        <button className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(index)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
