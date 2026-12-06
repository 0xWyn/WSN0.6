import { useEffect, useState } from "react";
import { getCroppedImg } from "./getCroppedImg";

export const useMediaOperations = (setter) => {
    const [cropping, setCropping] = useState(false);

    const [selectedFile, setSelectedFile] = useState({
        field: "",
        file: null,
    });

    const [mediaPreview, setMediaPreview] = useState({});

    const handleMediaUpload = (field, file) => {
        setter((prev) => ({ ...prev, [field]: file }));

        setMediaPreview((prev) => {
            if (prev[field]?.startsWith("blob:")) {
                URL.revokeObjectURL(prev[field]);
            }

            return {
                ...prev,
                [field]: URL.createObjectURL(file),
            };
        });

        setCropping(false);
    };

    const handleCropDone = async (field, pixels, filename) => {
        if (!pixels) {
            setCropping(false);
            return;
        }

        const croppedUrl = await getCroppedImg(
            URL.createObjectURL(selectedFile.file),
            pixels
        );

        const croppedFile = new File([croppedUrl], filename, {
            type: "image/jpeg",
        });

        handleMediaUpload(field, croppedFile);
        setCropping(false);
    };

    useEffect(() => {
        return () => {
            Object.values(mediaPreview).map((field) => {
                if (field.startsWith("blob:")) {
                    URL.revokeObjectURL(mediaPreview.field);
                }
            });
        };
    }, []);

    return {
        mediaPreview,
        handleCropDone,
        selectedFile,
        setSelectedFile,
        cropping,
        setCropping,
    };
};
