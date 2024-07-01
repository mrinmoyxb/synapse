//
//  UserDataModel.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import Foundation


struct User: Codable, Identifiable, Hashable {
    var id = NSUUID().uuidString
    let fullName: String
    let email: String
    var profileImageUrl: String?
}

extension User{
    static let MOCK_USER = User(fullName: "Mrinmoy User", email: "xyz@gmail.com", profileImageUrl: "soup")
}
