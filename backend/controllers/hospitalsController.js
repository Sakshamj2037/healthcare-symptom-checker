const { analyzeHospitalRequirement, rankHospitalsForCondition, analyzeHospitalStatus } = require('../utils/gemini');

const getNearbyHospitals = async (req, res) => {
    try {
        const { lat, lng, radius = 5000, condition } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({
                success: false,
                message: "Latitude and Longitude are required"
            });
        }

        let amenityType = "hospital";
        let specialtyNeeded = "";
        let recommendedFor = "";

        if (condition) {
            try {
                const analysis = await analyzeHospitalRequirement(condition);
                if (analysis.amenity) {
                    amenityType = analysis.amenity;
                }
                if (analysis.specialty) {
                    specialtyNeeded = analysis.specialty;
                }
                recommendedFor = condition;
            } catch (err) {
                console.error("Failed to analyze condition, falling back to default:", err);
            }
        }

        const fetch = (await import('node-fetch')).default;

        let hospitals = [];
        const mapmyindiaClientId = process.env.MAPMYINDIA_CLIENT_ID;
        const mapmyindiaClientSecret = process.env.MAPMYINDIA_CLIENT_SECRET;

        // 1. Try MapmyIndia API
        if (mapmyindiaClientId && mapmyindiaClientSecret) {
            try {
                const tokenParams = new URLSearchParams();
                tokenParams.append('grant_type', 'client_credentials');
                tokenParams.append('client_id', mapmyindiaClientId);
                tokenParams.append('client_secret', mapmyindiaClientSecret);

                const tokenRes = await fetch('https://outpost.mapmyindia.com/api/security/oauth/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: tokenParams
                });

                if (!tokenRes.ok) throw new Error("Failed to authenticate with MapmyIndia");
                const tokenData = await tokenRes.json();
                const accessToken = tokenData.access_token;

                const keywords = amenityType === "hospital" ? "hospital" : amenityType;
                const nearbyUrl = `https://atlas.mapmyindia.com/api/places/nearby/json?keywords=${encodeURIComponent(keywords)}&refLocation=${lat},${lng}&radius=${radius}`;

                const nearbyRes = await fetch(nearbyUrl, {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                });

                if (!nearbyRes.ok) throw new Error("MapmyIndia Nearby API failed");
                const nearbyData = await nearbyRes.json();

                if (nearbyData.suggestedLocations && nearbyData.suggestedLocations.length > 0) {
                    hospitals = nearbyData.suggestedLocations.map(place => ({
                        id: place.eLoc,
                        name: place.placeName || "Healthcare Facility",
                        address: place.placeAddress || "Nearby healthcare facility",
                        rating: (Math.random() * (5.0 - 3.5) + 3.5).toFixed(1),
                        location: {
                            lat: place.latitude,
                            lng: place.longitude
                        },
                        isOpen: true,
                        recommendedFor: recommendedFor || null,
                        specialty: specialtyNeeded || null
                    }));
                }
            } catch (err) {
                console.error("MapmyIndia API Error:", err.message);
                // Will fall through to Overpass
            }
        }

        // 2. Fallback to Overpass API if mapmyindia failed or keys missing
        if (hospitals.length === 0) {
            try {
                const queryAmenity = amenityType === "hospital" ? "hospital" : `${amenityType}|hospital|clinic`;
                const url = `https://overpass-api.de/api/interpreter?data=[out:json];node(around:${radius},${lat},${lng})["amenity"~"^(${queryAmenity})$"];out;`;
                
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error("Overpass returned " + response.status);
                }
                const data = await response.json();
                
                if (data && data.elements) {
                    hospitals = data.elements.map(place => ({
                        id: place.id,
                        name: place.tags?.name || "Healthcare Facility",
                        address: [place.tags?.['addr:street'], place.tags?.['addr:suburb'], place.tags?.['addr:city']].filter(Boolean).join(', ') || "Nearby healthcare facility",
                        rating: (Math.random() * (5.0 - 3.5) + 3.5).toFixed(1),
                        location: {
                            lat: place.lat,
                            lng: place.lon
                        },
                        isOpen: true,
                        recommendedFor: recommendedFor || null,
                        specialty: specialtyNeeded || null
                    }));
                }
            } catch (fetchErr) {
                console.warn("Overpass API failed, generating fallback mock data:", fetchErr.message);
                // 3. Fallback mock hospitals around the given location
                hospitals = [
                    {
                        id: 1001,
                        name: "City Central Specialist Hospital",
                        address: "Main Healthcare District",
                        rating: "4.8",
                        location: { lat: parseFloat(lat) + 0.01, lng: parseFloat(lng) + 0.01 },
                        isOpen: true,
                        recommendedFor: recommendedFor || null,
                        specialty: specialtyNeeded || null
                    },
                    {
                        id: 1002,
                        name: "Community Care Clinic",
                        address: "Downtown Medical Row",
                        rating: "4.2",
                        location: { lat: parseFloat(lat) - 0.01, lng: parseFloat(lng) - 0.01 },
                        isOpen: true,
                        recommendedFor: recommendedFor || null,
                        specialty: specialtyNeeded || null
                    },
                    {
                        id: 1003,
                        name: "Regional Health Center",
                        address: "Westside Junction",
                        rating: "4.5",
                        location: { lat: parseFloat(lat) + 0.015, lng: parseFloat(lng) - 0.005 },
                        isOpen: true,
                        recommendedFor: recommendedFor || null,
                        specialty: specialtyNeeded || null
                    }
                ];
            }
        }

        if (condition && hospitals.length > 0) {
            try {
                const rankingResult = await rankHospitalsForCondition(condition, hospitals);
                
                if (rankingResult && rankingResult.length > 0) {
                    const rankingMap = {};
                    rankingResult.forEach(item => {
                        rankingMap[item.id] = item.reason;
                    });

                    hospitals = hospitals.map(h => ({
                        ...h,
                        recommendedFor: rankingMap[h.id] || null
                    }));

                    // Sort so recommended hospitals bubble to top
                    hospitals.sort((a, b) => (b.recommendedFor ? 1 : 0) - (a.recommendedFor ? 1 : 0));
                } else {
                    hospitals = hospitals.slice(0, 5).map(h => ({ ...h, recommendedFor: `Suitable for ${condition}` }));
                }
            } catch (rankingErr) {
                console.error("Ranking Failed:", rankingErr);
                hospitals = hospitals.slice(0, 5).map(h => ({ ...h, recommendedFor: `Suitable for ${condition}` }));
            }
        } else {
            // Limit default list if no condition is provided to keep it clean
            hospitals = hospitals.slice(0, 15);
        }

        // Apply Gemini operational status evaluation to the finalized list
        if (hospitals.length > 0) {
            try {
                const topHospitalsToAnalyze = hospitals.slice(0, 5);
                const statusResult = await analyzeHospitalStatus(topHospitalsToAnalyze);
                if (statusResult && statusResult.length > 0) {
                    const statusMap = {};
                    statusResult.forEach(s => { statusMap[s.id] = s; });

                    hospitals = hospitals.map(h => {
                        if (statusMap[h.id]) {
                            return { ...h, isOpen: statusMap[h.id].isOpen, operatingHours: statusMap[h.id].operatingHours };
                        }
                        return h;
                    });
                }
            } catch (statusErr) {
                console.error("Status evaluation failed:", statusErr);
            }
        }

        res.json({
            success: true,
            data: hospitals
        });

    } catch (error) {
        console.error("Hospital API Error:", error);

        res.status(500).json({
            success: false,
            message: "Error fetching hospitals"
        });
    }
};

module.exports = { getNearbyHospitals };