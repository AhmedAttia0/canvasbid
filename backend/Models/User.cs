using Microsoft.AspNetCore.Identity;

namespace canvasBid.Models
{
    public class User: IdentityUser
    {  
        public string name { get; set; }
        public AccountStatus Status { get; set; } = AccountStatus.Pending;

        public List<Viewbids> bidsView { get; set; }
        public List<Viewartworks> artworkView { get; set; }
        public List<Watchlist> Watchlists { get; set; }

    }
}
