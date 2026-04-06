class User {
  final int id;
  final String name;
  final String email;
  final String? phone;
  final String? avatar;
  final String role;
  final bool isVerified;

  const User({
    required this.id,
    required this.name,
    required this.email,
    this.phone,
    this.avatar,
    required this.role,
    required this.isVerified,
  });

  factory User.fromJson(Map<String, dynamic> json) => User(
        id: json['id'] as int,
        name: json['name']?.toString() ?? '',
        email: json['email']?.toString() ?? '',
        phone: json['phone']?.toString(),
        avatar: json['avatar']?.toString(),
        role: json['role']?.toString() ?? 'customer',
        isVerified: json['is_verified'] == true || json['is_verified'] == 1,
      );
}

class Listing {
  final int id;
  final String title;
  final String? description;
  final String category;
  final double price;
  final String currency;
  final String? address;
  final String? city;
  final String? district;
  final double? lat;
  final double? lng;
  final double rating;
  final int reviewCount;
  final List<String> images;
  final List<String> amenities;
  final List<String> rules;
  final int maxGuests;
  final bool instantBook;
  final String status;
  final User? user;

  const Listing({
    required this.id,
    required this.title,
    this.description,
    required this.category,
    required this.price,
    required this.currency,
    this.address,
    this.city,
    this.district,
    this.lat,
    this.lng,
    required this.rating,
    required this.reviewCount,
    required this.images,
    required this.amenities,
    required this.rules,
    required this.maxGuests,
    required this.instantBook,
    required this.status,
    this.user,
  });

  factory Listing.fromJson(Map<String, dynamic> json) => Listing(
        id: json['id'] as int,
        title: json['title']?.toString() ?? '',
        description: json['description']?.toString(),
        category: json['category']?.toString() ?? '',
        price: (json['price_per_night'] ?? json['price'] ?? 0).toDouble(),
        currency: json['currency']?.toString() ?? 'LKR',
        address: json['address']?.toString(),
        city: json['city']?.toString(),
        district: json['district']?.toString(),
        lat: (json['latitude'] ?? json['lat'])?.toDouble(),
        lng: (json['longitude'] ?? json['lng'])?.toDouble(),
        rating: (json['average_rating'] ?? json['rating'] ?? 0).toDouble(),
        reviewCount: (json['review_count'] ?? json['reviews_count'] ?? 0) as int,
        images: _parseStringList(json['images']),
        amenities: _parseStringList(json['amenities']),
        rules: _parseStringList(json['rules']),
        maxGuests: (json['max_guests'] ?? 1) as int,
        instantBook: json['instant_book'] == true || json['instant_book'] == 1,
        status: json['status']?.toString() ?? 'active',
        user: json['user'] is Map<String, dynamic> ? User.fromJson(json['user']) : null,
      );

  String get heroImage => images.isNotEmpty ? images.first : '';
}

class Booking {
  final int id;
  final int listingId;
  final String? listingTitle;
  final String? customerName;
  final String checkIn;
  final String checkOut;
  final int guests;
  final double totalPrice;
  final double serviceFee;
  final double providerEarning;
  final String status;
  final String? specialRequests;
  final String createdAt;
  final Listing? listing;

  const Booking({
    required this.id,
    required this.listingId,
    this.listingTitle,
    this.customerName,
    required this.checkIn,
    required this.checkOut,
    required this.guests,
    required this.totalPrice,
    required this.serviceFee,
    required this.providerEarning,
    required this.status,
    this.specialRequests,
    required this.createdAt,
    this.listing,
  });

  factory Booking.fromJson(Map<String, dynamic> json) => Booking(
        id: json['id'] as int,
        listingId: (json['listing_id'] ?? 0) as int,
        listingTitle: json['listing']?['title']?.toString() ?? json['listing_title']?.toString(),
        customerName: json['user']?['name']?.toString() ?? json['customer_name']?.toString(),
        checkIn: json['check_in']?.toString() ?? '',
        checkOut: json['check_out']?.toString() ?? '',
        guests: (json['guests'] ?? 1) as int,
        totalPrice: (json['total_price'] ?? 0).toDouble(),
        serviceFee: (json['service_fee'] ?? 0).toDouble(),
        providerEarning: (json['provider_earning'] ?? 0).toDouble(),
        status: json['status']?.toString() ?? 'pending',
        specialRequests: json['special_requests']?.toString(),
        createdAt: json['created_at']?.toString() ?? '',
        listing: json['listing'] is Map<String, dynamic> ? Listing.fromJson(json['listing']) : null,
      );
}

class Review {
  final int id;
  final int rating;
  final String? comment;
  final String createdAt;
  final User? user;

  const Review({required this.id, required this.rating, this.comment, required this.createdAt, this.user});

  factory Review.fromJson(Map<String, dynamic> json) => Review(
        id: json['id'] as int,
        rating: (json['rating'] ?? 0) as int,
        comment: json['comment']?.toString(),
        createdAt: json['created_at']?.toString() ?? '',
        user: json['user'] is Map<String, dynamic> ? User.fromJson(json['user']) : null,
      );
}

class Category {
  final int id;
  final String name;
  final String slug;
  final String? icon;

  const Category({required this.id, required this.name, required this.slug, this.icon});

  factory Category.fromJson(Map<String, dynamic> json) => Category(
        id: json['id'] as int,
        name: json['name']?.toString() ?? '',
        slug: json['slug']?.toString() ?? '',
        icon: json['icon']?.toString(),
      );
}

class Conversation {
  final int id;
  final User? otherUser;
  final String? lastMessage;
  final String? updatedAt;
  final int unreadCount;

  const Conversation({required this.id, this.otherUser, this.lastMessage, this.updatedAt, required this.unreadCount});

  factory Conversation.fromJson(Map<String, dynamic> json) => Conversation(
        id: json['id'] as int,
        otherUser: json['other_user'] is Map<String, dynamic> ? User.fromJson(json['other_user']) : null,
        lastMessage: json['last_message']?.toString(),
        updatedAt: json['updated_at']?.toString(),
        unreadCount: (json['unread_count'] ?? 0) as int,
      );
}

class Message {
  final int id;
  final int senderId;
  final String body;
  final String createdAt;

  const Message({required this.id, required this.senderId, required this.body, required this.createdAt});

  factory Message.fromJson(Map<String, dynamic> json) => Message(
        id: json['id'] as int,
        senderId: (json['sender_id'] ?? 0) as int,
        body: json['body']?.toString() ?? '',
        createdAt: json['created_at']?.toString() ?? '',
      );
}

class WalletData {
  final double balance;
  final int pearlPoints;
  final List<WalletTransaction> transactions;

  const WalletData({required this.balance, required this.pearlPoints, required this.transactions});

  factory WalletData.fromJson(Map<String, dynamic> json) => WalletData(
        balance: (json['balance'] ?? 0).toDouble(),
        pearlPoints: (json['pearl_points'] ?? 0) as int,
        transactions: (json['transactions'] as List<dynamic>?)
                ?.map((t) => WalletTransaction.fromJson(t as Map<String, dynamic>))
                .toList() ??
            [],
      );
}

class WalletTransaction {
  final int id;
  final String type;
  final double amount;
  final String? description;
  final String createdAt;

  const WalletTransaction({
    required this.id,
    required this.type,
    required this.amount,
    this.description,
    required this.createdAt,
  });

  factory WalletTransaction.fromJson(Map<String, dynamic> json) => WalletTransaction(
        id: json['id'] as int,
        type: json['type']?.toString() ?? '',
        amount: (json['amount'] ?? 0).toDouble(),
        description: json['description']?.toString(),
        createdAt: json['created_at']?.toString() ?? '',
      );
}

class AppNotification {
  final int id;
  final String type;
  final String title;
  final String? body;
  final bool isRead;
  final String createdAt;

  const AppNotification({
    required this.id,
    required this.type,
    required this.title,
    this.body,
    required this.isRead,
    required this.createdAt,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) => AppNotification(
        id: json['id'] as int,
        type: json['type']?.toString() ?? '',
        title: json['data']?['title']?.toString() ?? json['title']?.toString() ?? '',
        body: json['data']?['body']?.toString() ?? json['body']?.toString(),
        isRead: json['read_at'] != null,
        createdAt: json['created_at']?.toString() ?? '',
      );
}

class TaxiRide {
  final int id;
  final double pickupLat;
  final double pickupLng;
  final double dropoffLat;
  final double dropoffLng;
  final String? pickupAddress;
  final String? dropoffAddress;
  final double? fare;
  final String status;
  final String? driverName;
  final String createdAt;

  const TaxiRide({
    required this.id,
    required this.pickupLat,
    required this.pickupLng,
    required this.dropoffLat,
    required this.dropoffLng,
    this.pickupAddress,
    this.dropoffAddress,
    this.fare,
    required this.status,
    this.driverName,
    required this.createdAt,
  });

  factory TaxiRide.fromJson(Map<String, dynamic> json) => TaxiRide(
        id: json['id'] as int,
        pickupLat: (json['pickup_lat'] ?? 0).toDouble(),
        pickupLng: (json['pickup_lng'] ?? 0).toDouble(),
        dropoffLat: (json['dropoff_lat'] ?? 0).toDouble(),
        dropoffLng: (json['dropoff_lng'] ?? 0).toDouble(),
        pickupAddress: json['pickup_address']?.toString(),
        dropoffAddress: json['dropoff_address']?.toString(),
        fare: json['fare']?.toDouble(),
        status: json['status']?.toString() ?? 'pending',
        driverName: json['driver']?['name']?.toString(),
        createdAt: json['created_at']?.toString() ?? '',
      );
}

List<String> _parseStringList(dynamic value) {
  if (value is List) return value.map((e) => e.toString()).toList();
  if (value is String && value.isNotEmpty) return value.split(',').map((e) => e.trim()).toList();
  return [];
}
