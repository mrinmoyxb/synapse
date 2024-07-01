//
//  ProfileView.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import SwiftUI

struct ProfileView: View {
    var body: some View {
        VStack{
            //profile pic and name
            VStack {
                Image(systemName: "person.circle.fill")
                    .resizable()
                    .frame(width: 80, height: 80)
                    .foregroundColor(Color(.systemBlue))
                
                Text("Mrinmoy Borah")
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
    ProfileView()
}
