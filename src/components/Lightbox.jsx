// src/components/Lightbox.jsx (FINAL FIX: Simplified & Robust)
import React from 'react';
import { X } from "lucide-react";

export default function Lightbox({ mainSrc, onCloseRequest }) { 

    if (!mainSrc) return null;

    return (
        // 1. BACKDROP: Click anywhere on the backdrop calls the close handler
        <div 
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" // Use z-50 to stack above z-40 modal, and black/90 for visibility
            onClick={onCloseRequest}
        > 
            
            {/* 2. CLOSE BUTTON: Fixed position, high z-index, always visible */}
            <button
                onClick={onCloseRequest}
                // Use a high Z-index (z-[60] or higher) and fixed positioning
                className="fixed top-4 right-4 p-3 text-white bg-red-600 rounded-full hover:bg-red-700 transition z-50" 
                aria-label="Close Lightbox"
            >
                <X size={28} />
            </button>


            {/* 3. IMAGE CONTAINER: Ensure content is centered and stops propagation */}
            <div 
                className="max-w-full max-h-[90vh] flex justify-center items-center" 
                onClick={(e) => e.stopPropagation()} // Prevents closing when clicking the image
            >
                {/* The Image */}
                <img 
                    src={mainSrc} 
                    className="max-w-full max-h-[90vh] rounded shadow-2xl object-contain" 
                    alt="Verification Document Preview" 
                /> 
            </div>
        </div>
    );
}