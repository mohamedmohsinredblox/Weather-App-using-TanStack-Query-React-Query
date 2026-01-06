import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import React, { useEffect, useRef, useState } from 'react'
import cloud from '../assets/cloud.mp4'
import rainy from '../assets/rainy.mp4'
import summer from '../assets/summer.mp4'
import clear from '../assets/clear.mp4'


const Weatherget = () => {

    let [placeData, setplaceData] = useState('')
    let [errorPlace, setErrorPlace] = useState('')
    const inputref = useRef(null)


    const ipLoc = async () => {
        const localip = await axios.get('http://ip-api.com/json/?fields=61439')
        return setplaceData(localip.data.city)
    }

    useEffect(() => {
        if (placeData === '') {
            ipLoc()
        }
    }, [])


    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputref.current.value === '') {
            setErrorPlace("Enter a Location")
        }
        else {
            setErrorPlace("")
            setplaceData(inputref.current.value)
            inputref.current.value = ''
        }
    }


    const { data: placeInfo, isFetched: isGetplace, isLoading: loadingPlace } = useQuery({
        queryKey: ['place', placeData],
        queryFn: async () => {
            const res = await axios.get(
                `https://api.openweathermap.org/geo/1.0/direct?q=${placeData}&limit=5&appid=902c56c9535557d1000a0aa63dbec13a`
            )
            const matchedPlace = res.data.find(
                (place) => place.name.toLowerCase() === placeData.toLowerCase()
            )
            return matchedPlace || null
        },
        enabled: !!placeData
    })


    const { lat, lon } = placeInfo || {}

    const { data: getWeather, isLoading: loadingData, isError: isErrordata } = useQuery({
        queryKey: ['weather', lat, lon],
        queryFn: async () => {
            const res = await axios.get(
                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=902c56c9535557d1000a0aa63dbec13a`
            )
            return res.data
        },
        enabled: !!lat && !!lon
    })

    let temptocel = Math.round(getWeather?.main.temp - 273.15) || 0;
    let climate = getWeather?.weather[0]?.main.toLowerCase() || '';

    let getPlace = !!placeInfo



    return (
        <>
            <div className="weather-div">
                <div className="weather">
                    <h1>Weather Climate</h1>
                    <form onSubmit={handleSubmit}>
                        <input type="text" name='name' ref={inputref} placeholder='Enter a Location' />
                        <button type='submit' className='search-btn'>Search</button>
                        <p style={{color: 'red'}}>{errorPlace}</p>
                    </form>

                    {loadingPlace || loadingData ? (
                        <h3>Loading...</h3>
                    ) : isErrordata ? (
                        <p>Error</p>
                    ) : isGetplace && !getPlace ? (
                        <p>Not found</p>
                    ) : getPlace ? (
                        <div className="weather-card">
                            <h2 className="city">{placeInfo?.name}</h2>
                            <h4>{getWeather?.weather[0]?.main}</h4>
                            <h1 className="temp">
                                {temptocel} <span className="temp-cel"></span> C
                            </h1>
                            <div className="weather-sub">
                                <h3>Humidity: <span>{getWeather?.main.humidity}</span></h3>
                                <h3>Pressure: <span>{getWeather?.main.pressure} hPa</span></h3>
                                <h3>Speed: <span>{getWeather?.wind.speed}</span></h3>
                            </div>
                        </div>
                    ) : null}



                </div>
            </div>
            <div className="video-container">
                <video className="bg-video" src=
                    {cloud}
                    autoPlay loop muted>
                </video>
            </div>
            {climate === 'rain' && <div className="video-container">
                <video className="bg-video" src=
                    {rainy}
                    autoPlay loop muted>
                </video>
            </div>}
            {climate === 'summer' && <div className="video-container">
                <video className="bg-video" src=
                    {summer}
                    autoPlay loop muted>
                </video>
            </div>}
            {climate === 'clear' && <div className="video-container">
                <video className="bg-video" src=
                    {clear}
                    autoPlay loop muted>
                </video>
            </div>}
        </>
    )
}

export default Weatherget
