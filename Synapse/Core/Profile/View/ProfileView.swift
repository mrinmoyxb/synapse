//
//  ProfileView.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import SwiftUI
import PhotosUI

struct ProfileView: View {
    
    @StateObject var viewModel: ProfilePicUpload = ProfilePicUpload()
    let user: User
    
    var body: some View {
        VStack{
            //profile pic and name
            VStack {
                PhotosPicker(selection: $viewModel.selectedItem) {
                    if let profilePic = viewModel.profileImage {
                        profilePic
                            .resizable()
                            .scaledToFit()
                            .frame(width: 80, height: 80)
                            .clipShape(Circle())
                    } else {
                        Image(user.profileImageUrl ?? "")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 80, height: 80)
                            .clipShape(/*@START_MENU_TOKEN@*/Circle()/*@END_MENU_TOKEN@*/)
                    }
                }
                
                Text(user.fullName)
                    .font(.title2)
                    .fontWeight(.semibold)
            }
            
            // functions
            List{
                
                // section1
                Section{
                    ForEach(SettingsOptionViewModel.allCases){option in
                        HStack{
                            Image(systemName: option.imageName)
                                .resizable()
                                .frame(width: 26, height: 26)
                                .foregroundColor(option.imageBackgroundColor)
                            
                            Text(option.title)
                                .font(.subheadline)
                        }
                    }
                }
                
                // section2
                Section{
                    Button{
                        // action
                    }label:{
                        Text("Log Out")
                    }
                    
                    Button{
                        // action
                    }label: {
                        Text("Delete Account")
                    }
                }.foregroundColor(.red)
                
                
            }
            
        }
    }
}

#Preview {
    ProfileView(user: User.MOCK_USER)
}
