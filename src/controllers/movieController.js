import { prisma } from "../config/db.js"

const addMovie = async (req, res) =>{
    const {title, overview, releaseYear, genres, runtime, posterUrl} = req.body

    // Check if movie already exsists (will do it latter)

    const newMovie = await prisma.movie.create({
        data: {
            title,
            overview,
            releaseYear,
            genres,
            runtime,
            posterUrl,
            createdBy: req.user.id
        },
    })

    res.status(201).json({
        status: "Success",
        data: {
            newMovie
        }
    })


}


// only the user who added the movie can update
const updateMovie = async (req, res) => {
    const {title, overview, releaseYear, genres, runtime, posterUrl} = req.body

    // Find Movie and verify exsitense
    const movie = await prisma.movie.findUnique({
        where: {id: req.params.id},
    })

    if(!movie){
        return res.status(404).json({error: "Movie not found"})
    }

    // Ensure only the person who added the Movie can update
    if(movie.createdBy !== req.user.id){
        return res.status(403).json({error: "Not allowed to update the movie"})
    }

    // Build update data
    const updateData = {}
    if(title !== undefined) updateData.title = title;
    if(overview !== undefined) updateData.overview = overview;
    if(releaseYear !== undefined) updateData.releaseYear = releaseYear;
    if(genres !== undefined) updateData.genres = genres;
    if(runtime !== undefined) updateData.runtime = runtime;
    if(posterUrl !== undefined) updateData.posterUrl = posterUrl;

    // Update movie
    const updatedItem = await prisma.movie.update({
        where: {id: req.params.id},
        data: updateData
    })

    res.status(200).json({
        status: "Success",
        data: {
            movie: updatedItem
        }
    })

}

// only the user who added the movie can delete
const removeMovie = async (req, res) =>{

    // Find Movie and verify exsitense
    const movie = await prisma.movie.findUnique({
        where: {id: req.params.id},
    })


    if(!movie) {
        return res.status(404).json({error: "Movie not found"})
    }

    // Ensure only the person who added the Movie can delete
    if(movie.createdBy !== req.user.id) {
        return res.status(403).json({error: "Not allowed to delete this movie"})
    }

    await prisma.movie.delete({
        where: {id: req.params.id},
    })

    res.status(200).json({
        status: "success",
        message: "Movie removed from database"
    })
}

export {addMovie, updateMovie, removeMovie}