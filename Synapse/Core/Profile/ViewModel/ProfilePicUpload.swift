//
//  ProfilePicUpload.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import Foundation
import PhotosUI
import SwiftUI

class ProfilePicUpload: ObservableObject{
    
    // select an image from gallery
    @Published var selectedItem: PhotosPickerItem? {
        didSet{ 
            Task{try await loadImage()}
        }
    }
    
    // image that we want to display in the view -> accessible through the view model
    @Published var profileImage: Image?
    
    // selecting to final display in UI
    func loadImage() async throws{
        
        // selected image
        guard let item = selectedItem else{
            return
        }
        
        // get the data associated with the image selected
        guard let imageData = try await item.loadTransferable(type: Data.self) else {return}
        
        // final image
        guard let uiImage = UIImage(data: imageData) else { return }
        
        self.profileImage = Image(uiImage: uiImage)
    }
}
