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
                    ForEach(0...5, id: \.self){option in
                        HStack{
                            Image(systemName: "bell.circle.fill")
                                .resizable()
                                .frame(width: 24, height: 24)
                                .foregroundColor(Color(.black))
                            
                            Text("Notifications")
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
