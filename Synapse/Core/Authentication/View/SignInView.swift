//
//  SignInView.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import SwiftUI

struct SignInView: View {
    
    @State private var email: String = ""
    @State private var password: String = ""
    @State private var fullName: String = ""
    @Environment (\.dismiss) var dismiss
    
    var body: some View {
        VStack{
            
            Spacer()
            
            // logo
            Circle()
                .frame(width: 150, height: 150)
                .padding(.all)
            
            VStack(spacing: 10){
                // email
                TextField("Enter your email", text: $email)
                    .font(.subheadline)
                    .padding(12)
                    .background(Color(.systemGray6))
                    .cornerRadius(10)
                    .padding(.horizontal)
                
                //full name
                TextField("Enter your full name", text: $fullName)
                    .font(.subheadline)
                    .padding(12)
                    .background(Color(.systemGray6))
                    .cornerRadius(10)
                    .padding(.horizontal)
                
                // password
                SecureField("Enter your password", text: $password)
                    .font(.subheadline)
                    .padding(12)
                    .background(Color(.systemGray6))
                    .cornerRadius(10)
                    .padding(.horizontal)
            }
            
            //sign up buttton
            Button{
                print("Sign Up")
            }label:{
                Text("Sign Up")
                    .frame(width: 360, height: 40)
                    .font(.subheadline)
                    .background(Color(.systemBlue))
                    .foregroundColor(.white)
                    .fontWeight(.semibold)
                    .cornerRadius(10)
            }
            .padding(.vertical)
            
            Spacer()
            Divider()
            
            // sign in
            Button{
                dismiss()
            }label:{
                HStack(spacing: 3){
                    Text("Already have an account?")
                    
                    Text("Sign In")
                        .fontWeight(.semibold)
                }.font(.footnote)
                    .padding(.vertical)
            }
            
        }
    }
}

#Preview {
    SignInView()
}
