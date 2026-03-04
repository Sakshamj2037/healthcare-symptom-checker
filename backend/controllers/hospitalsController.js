const getNearbyHospitals = async (req, res) => {
    try {
        const { lat, lng, radius = 5000 } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({
                success: false,
                message: 'Latitude (lat) and Longitude (lng) are required.'
            });
        }

        const apiKey = process.env.GOOGLE_PLACES_API_KEY;

        // If no API key is provided, return mock data for development purposes.
        if (!apiKey || apiKey === 'YOUR_GOOGLE_PLACES_API_KEY_HERE') {
            console.warn('Handling /api/hospitals/nearby: No Google Places API key found. Returning mock data.');
            return res.status(200).json({
                success: true,
                data: [
                    {
                        id: 'mock_1',
                        name: 'City General Hospital',
                        address: '123 Healthcare Ave, Downtown',
                        rating: 4.5,
                        distance: '2.4 km',
                        isOpen: true
                    },
                    {
                        id: 'mock_2',
                        name: 'Metro Care Clinic',
                        address: '45 Wellness Blvd, Suburb',
                        rating: 4.2,
                        distance: '3.1 km',
                        isOpen: true
                    },
                    {
                        id: 'mock_3',
                        name: 'Sunrise Medical Center',
                        address: '77 Health St, Eastside',
                        rating: 4.8,
                        distance: '5.6 km',
                        isOpen: false
                    }
                ]
            });
        }

        // Call the real Google Places Nearby Search API
        const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=hospital|pharmacy&key=${apiKey}`;

        const fetch = (await import('node-fetch')).default || global.fetch; // using builtin fetch or node-fetch
        const response = await fetch(url);
        const data = await response.json();

        if (data.status !== 'OK') {
            return res.status(400).json({
                success: false,
                message: `Google Places API Error: ${data.status}`
            });
        }

        // Format the response
        const hospitals = data.results.map(place => ({
            id: place.place_id,
            name: place.name,
            address: place.vicinity,
            rating: place.rating || 'N/A',
            location: place.geometry.location,
            isOpen: place.opening_hours ? place.opening_hours.open_now : null
        }));

        res.status(200).json({
            success: true,
            data: hospitals
        });

    } catch (error) {
        console.error('Error fetching nearby hospitals:', error);
        res.status(500).json({ success: false, message: 'Server error while fetching hospitals.' });
    }
};

module.exports = {
    getNearbyHospitals
};
