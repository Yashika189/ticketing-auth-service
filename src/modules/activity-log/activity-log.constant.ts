export const ROLE_CONSTANTS = {
    DEFAULT_ROLES: {
        SUPER_ADMIN: 'Super Admin',
    },
    PERMISSIONS: {
        VIEW: 'view',
        EDIT: 'edit',
        ADD: 'add',
        DELETE: 'delete',
        EXPORT: 'export',
        IMPORT: 'import',
        BULK_OPERATION: 'bulk_operation',
        STATUS_CHANGE: 'status_change'
    },
    MODULES: {
         DASHBOARD: "dashboard",
         USER: "user",
         ROLE_BASED_ACCESS_CONTROL: "role_based_access_control",
         CMS: "cms_management",
         SUB_ADMIN_MANGEMENT: "sub_admin_management",
         BANNER_MANAGEMENT: "banner_management",
         STREAMING_SERVICES: "streaming_services",
         STREAM_PARTNER_MANAGEMENT: "stream_partner_management",
         NOTIFICATION_MANAGEMENT: "notification_management",
         PAGE_ELEMENT_MANAGEMENT: "page_element_management",
        // CUSTOMER: "customer",
        // ORDERS: "orders",
        // INVENTORY: "inventory",
        // ITEM: "item",
        // CATEGORY: "category",
        // CONCERN: "concern",
        // COLLECTION: "collection",
        // BUNDLE: "bundle",
        // ZONE: "zone",
        // BRANCH: "branch",
        // BRAND: "brand",
        // TAGS: "tags",
        // SUPPLIER: "supplier",
        // REVIEW: "review",
        // FLASH_SALES: "flash_sales",
        // PROMO_CODES: "promo_codes",
        // SPIN_WHEEL: "spin_wheel",
        // REFERRAL: "referral",
        // POPUP: "popup", 
        // REPORTS: "reports",
        // IMPORT_EXPORT: "import_export",
        // IMAGE_LIBRARY: "image_library",
        // ACTIVITY_LOG: "activity_log",
        // PAYMENT: "payment",
        // NOTIFICATION: "notification",
        // SEARCH: "search",
        // ALGOLIA: "algolia",
        // POPUP_BANNER: "popup_banner"
    },
    STATUS: {
        INACTIVE: 'INACTIVE',
        ACTIVE: 'ACTIVE',
        DELETED: 'DELETED',
        BLOCKED: 'BLOCKED'
    }
};

// API Pattern Recognition Constants
export const API_PATTERNS = {
    // Common endpoint patterns
    ENDPOINT_PATTERNS: {
        // CRUD Operations
        CREATE: /^\/?$/,  // POST /
        LIST: /^\/?(list|for-dropdown|dropdown)?\/?$/,
        DETAILS: /^\/?(details\/:id|:id|all-details\/:id)\/?$/,
        UPDATE: /^\/?:id\/?$/,
        DELETE: /^\/?:id\/?$/,

        // Status Operations
        STATUS: /^\/?:id\/status\/?$/,
        ACTIVATE: /^\/?(activate|inactivate)\/?$/,

        // Bulk Operations
        BULK_UPLOAD: /^\/?(bulk-upload|bulk-upload\/\w+)\/?$/,
        BULK_DELETE: /^\/?(bulk-delete|bulk-upload\/\w+)\/?$/,

        // Export/Import
        EXPORT: /^\/?(export|export\/\w+)\/?$/,
        IMPORT: /^\/?(import|import-format)\/?$/,

        // Special Operations (currently used)
        SEARCH: /^\/?(search|plp\/\w+|popular-searches)\/?$/,
        // SYNC: /^\/?(sync-data|process-pending|process-failed)\/?$/,
        // BANNER_ITEMS: /^\/?(banner\/:bannerId\/items|banner\/:id)\/?$/,
        // BANNER_USERS: /^\/?(banner-users|add-banner-user|banner-user\/:bannerId\/:userId)\/?$/,
        // TIER_LIST: /^\/?(tier|tier-list)\/?$/,
        // WISHLIST: /^\/?(wishlist|wishlist\/ids)\/?$/,

        // Authentication
        AUTH: /^\/?(login|logout|forgot-password|reset-password|verify-otp|resend-otp|change-password|profile|update-profile)\/?$/,

        // Media Operations
        MEDIA: /^\/?(fetch-presigned-url|fetch-multiple-presigned-urls|delete-multiple-media)\/?$/
    },

    // HTTP Method to Action Mapping
    METHOD_ACTIONS: {
        'GET': 'view',
        'POST': 'add',
        'PUT': 'edit',
        'PATCH': 'edit',
        'DELETE': 'delete'
    },

    // Special endpoint to action mapping
    SPECIAL_ACTIONS: {
        '/activate': 'activate',
        '/inactivate': 'inactivate',
        '/bulk-upload': 'bulk_upload',
        '/bulk-delete': 'bulk_delete',
        '/export': 'export',
        '/import': 'import',
        // '/sync-data': 'sync',
        // '/process-pending': 'process',
        // '/process-failed': 'retry',
        '/for-dropdown': 'view_dropdown',
        '/list': 'view_list',
        '/details': 'view_details',
        '/status': 'change_status',
        // '/wishlist': 'manage_wishlist',
        '/search': 'search',
        // '/tier': 'manage_tier',
        // '/banner': 'manage_banner',
        '/login': 'login',
        '/logout': 'logout',
        '/forgot-password': 'forgot_password',
        '/verify-otp': 'verify_otp',
        '/resend-otp': 'resend_otp',
        '/reset-password': 'reset_password',
        '/change-password': 'change_password',
        '/profile': 'view_profile',
        '/update-profile': 'update_profile'
    },

    // Module inference patterns
    MODULE_PATTERNS: {
        // Active admin endpoint module mappings
        'roles': 'role-management',
        'role': 'role-management',
        'role-management': 'role-management',
        'user': 'user',
        'users': 'user',
        'subadmin': 'subadmin-management',
        'sub-admin': 'subadmin-management',
        'subadmin-management': 'subadmin-management',
        'static-page-management': 'cms-management',
        'cms': 'cms-management',
        'streaming-management': 'streaming-services',
        'streaming-services': 'streaming-services',
        'streaming-services-management': 'streaming-services',
        'stream-partner-management': 'stream-partner-management',
        'notification-management': 'notification-management',
        'page-element-management': 'page-element-management',
        'notification': 'notification-management',
        'notifications': 'notification-management',

        // Not currently used by active admin endpoints
        // 'category': 'category',
        // 'categories': 'category',
        // 'brand': 'brand',
        // 'brands': 'brand',
        // 'item': 'item',
        // 'items': 'item',
        // 'product': 'item',
        // 'products': 'item',
        // 'customer': 'customer',
        // 'customers': 'customer',
        // 'order': 'orders',
        // 'orders': 'orders',
        // 'inventory': 'inventory',
        // 'concern': 'concern',
        // 'concerns': 'concern',
        // 'collection': 'collection',
        // 'collections': 'collection',
        // 'bundle': 'bundle',
        // 'bundles': 'bundle',
        // 'zone': 'zone',
        // 'zones': 'zone',
        // 'branch': 'branch',
        // 'branches': 'branch',
        // 'tag': 'tags',
        // 'tags': 'tags',
        // 'supplier': 'supplier',
        // 'suppliers': 'supplier',
        // 'review': 'review',
        // 'reviews': 'review',
        // 'flash-sales': 'flash_sales',
        // 'flash_sales': 'flash_sales',
        // 'promo-codes': 'promo_codes',
        // 'promo_codes': 'promo_codes',
        // 'spin-wheel': 'spin_wheel',
        // 'spin_wheel': 'spin_wheel',
        // 'referral': 'referral',
        // 'referrals': 'referral',
        // 'popup': 'popup',
        // 'popups': 'popup',
        // 'popup-banner': 'popup_banner',
        // 'popup_banner': 'popup_banner',
        // 'reports': 'reports',
        // 'import-export': 'import_export',
        // 'import_export': 'import_export',
        // 'image-library': 'image_library',
        // 'image_library': 'image_library',
        // 'payment': 'payment',
        // 'payments': 'payment',
        // 'search': 'search',
        // 'algolia': 'algolia',
        // 'algolia-search': 'algolia',
    },

    // Action description templates
    ACTION_DESCRIPTIONS: {
        'view': 'Viewed {resource}',
        'add': 'Added new {resource}',
        'edit': 'Updated {resource}',
        'delete': 'Deleted {resource}',
        'activate': 'Activated {resource}',
        'inactivate': 'Deactivated {resource}',
        'bulk_upload': 'Bulk uploaded {resource}',
        'bulk_delete': 'Bulk deleted {resource}',
        'export': 'Exported {resource}',
        'import': 'Imported {resource}',
        'sync': 'Synchronized {resource}',
        'process': 'Processed {resource}',
        'retry': 'Retried {resource}',
        'view_dropdown': 'Viewed {resource} dropdown',
        'view_list': 'Viewed {resource} list',
        'view_details': 'Viewed {resource} details',
        'change_status': 'Changed {resource} status',
        'manage_wishlist': 'Managed {resource} wishlist',
        'search': 'Searched {resource}',
        'manage_tier': 'Managed {resource} tier',
        'manage_banner': 'Managed {resource} banner',
        'login': 'Logged in',
        'logout': 'Logged out',
        'forgot_password': 'Requested password reset',
        'verify_otp': 'Verified OTP',
        'resend_otp': 'Resent OTP',
        'reset_password': 'Reset password',
        'change_password': 'Changed password',
        'view_profile': 'Viewed profile',
        'update_profile': 'Updated profile'

    }
};