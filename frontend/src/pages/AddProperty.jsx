
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../App.css";

function AddProperty() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        property_type: "house",
        description: "",
        price: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        area: "",
        bedrooms: "",
        bathrooms: "",
    });

    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleImages = (e) => {
        const selectedImages = Array.from(e.target.files || []);

        setImages(selectedImages);
        setPreviews(
            selectedImages.map((file) => ({
                name: file.name,
                url: URL.createObjectURL(file),
            }))
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            const propertyResponse = await API.post(
                "properties/",
                {
                    ...formData,
                    price: Number(formData.price),
                    area: Number(formData.area),
                    bedrooms: Number(formData.bedrooms || 0),
                    bathrooms: Number(formData.bathrooms || 0),
                }
            );

            const propertyId = propertyResponse.data.id;

            if (images.length > 0) {
                const imageData = new FormData();

                images.forEach((image) => {
                    imageData.append("images", image);
                });

                await API.post(
                    `properties/${propertyId}/images/`,
                    imageData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );
            }

            setMessage("Property added successfully!");

            setTimeout(() => {
                navigate("/manage-properties");
            }, 1200);

        } catch (err) {
            setError(
                err.response?.data
                    ? JSON.stringify(err.response.data)
                    : "Unable to add property. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="property-page">
            <div className="property-page-header">
                <div>
                    <span className="eyebrow">SELLER PORTAL</span>
                    <h1>Add New Property</h1>
                    <p>Enter your property details and upload photographs.</p>
                </div>

                <button
                    type="button"
                    className="property-back-button"
                    onClick={() => navigate("/dashboard")}
                >
                    Back to Dashboard
                </button>
            </div>

            <form className="property-form" onSubmit={handleSubmit}>
                <section className="property-section">
                    <h2>Basic Information</h2>

                    <div className="property-grid">
                        <div className="property-field full-width">
                            <label>Property Title *</label>
                            <input
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Example: 3 BHK Luxury Apartment"
                                required
                            />
                        </div>

                        <div className="property-field">
                            <label>Property Type *</label>
                            <select
                                name="property_type"
                                value={formData.property_type}
                                onChange={handleChange}
                                required
                            >
                                <option value="house">House</option>
                                <option value="flat">Flat</option>
                                <option value="villa">Villa</option>
                                <option value="plot">Plot</option>
                                <option value="commercial">Commercial</option>
                            </select>
                        </div>

                        <div className="property-field">
                            <label>Price (₹) *</label>
                            <input
                                type="number"
                                name="price"
                                min="1"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="Enter property price"
                                required
                            />
                        </div>

                        <div className="property-field full-width">
                            <label>Description *</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe your property..."
                                rows="5"
                                required
                            />
                        </div>
                    </div>
                </section>

                <section className="property-section">
                    <h2>Location Details</h2>

                    <div className="property-grid">
                        <div className="property-field full-width">
                            <label>Full Address *</label>
                            <input
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Enter property address"
                                required
                            />
                        </div>

                        <div className="property-field">
                            <label>City *</label>
                            <input
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                placeholder="City"
                                required
                            />
                        </div>

                        <div className="property-field">
                            <label>State *</label>
                            <input
                                name="state"
                                value={formData.state}
                                onChange={handleChange}
                                placeholder="State"
                                required
                            />
                        </div>

                        <div className="property-field">
                            <label>Pincode *</label>
                            <input
                                name="pincode"
                                value={formData.pincode}
                                onChange={handleChange}
                                placeholder="Pincode"
                                maxLength="6"
                                pattern="[0-9]{6}"
                                required
                            />
                        </div>
                    </div>
                </section>

                <section className="property-section">
                    <h2>Property Specifications</h2>

                    <div className="property-grid">
                        <div className="property-field">
                            <label>Area (sq. ft.) *</label>
                            <input
                                type="number"
                                name="area"
                                min="1"
                                value={formData.area}
                                onChange={handleChange}
                                placeholder="Area"
                                required
                            />
                        </div>

                        <div className="property-field">
                            <label>Bedrooms</label>
                            <input
                                type="number"
                                name="bedrooms"
                                min="0"
                                value={formData.bedrooms}
                                onChange={handleChange}
                                placeholder="Number of bedrooms"
                            />
                        </div>

                        <div className="property-field">
                            <label>Bathrooms</label>
                            <input
                                type="number"
                                name="bathrooms"
                                min="0"
                                value={formData.bathrooms}
                                onChange={handleChange}
                                placeholder="Number of bathrooms"
                            />
                        </div>
                    </div>
                </section>

                <section className="property-section">
                    <h2>Property Photographs</h2>
                    <p className="property-help">
                        Select multiple photographs of your property.
                    </p>

                    <div className="image-upload-area">
                        <input
                            type="file"
                            id="property-images"
                            accept="image/*"
                            multiple
                            onChange={handleImages}
                        />

                        <label htmlFor="property-images">
                            <span className="upload-icon">＋</span>
                            <strong>Choose Property Images</strong>
                            <span>Select multiple photos from your device</span>
                        </label>
                    </div>

                    {previews.length > 0 && (
                        <div className="image-preview-grid">
                            {previews.map((image, index) => (
                                <div className="image-preview" key={index}>
                                    <img src={image.url} alt={image.name} />
                                    <span>{image.name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {message && (
                    <div className="property-success">{message}</div>
                )}

                {error && (
                    <div className="property-error">{error}</div>
                )}

                <div className="property-submit-area">
                    <button
                        type="button"
                        className="property-cancel-button"
                        onClick={() => navigate("/dashboard")}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="property-submit-button"
                        disabled={loading}
                    >
                        {loading ? "Saving Property..." : "Submit Property"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddProperty;
