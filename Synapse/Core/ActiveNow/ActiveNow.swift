//
//  ActiveNow.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import SwiftUI

struct ActiveNow: View {
    var body: some View {
        ScrollView(.horizontal, showsIndicators: false){
            
            HStack(spacing: 32){
                ForEach(0...10, id: \.self){user in
                    VStack{
                        ZStack(alignment: .bottomTrailing){
                            CircularProfileImageView(user: User.MOCK_USER, size: .xSmall)
                            
                            ZStack{
                                Circle()
                                    .fill(.white)
                                    .frame(width: 18, height: 18)
                                
                                Circle()
                                    .fill(.green)
                                    .frame(width: 12, height: 12)
                            }
                        }
                        
                        Text("Linus")
                            .font(.subheadline)
                            .fontWeight(.semibold)
                            .foregroundColor(Color(.gray))
                    }
                }
            }.padding()
        }.frame(height: 106)
    }
}

#Preview {
    ActiveNow()
}
