import Matches from '@/features/connections/Matches'
import BuyerDashboard from './BuyerDashboard'
import { ExploreProduce, SavedListings } from './BuyerProduce'
import BuyerDetails from './BuyerDetails'
import BuyerRequirements from './BuyerRequirements'
import BuyerEnquiries from './BuyerEnquiries'
import { PageHeading } from '@/features/office/Shared'
import './buyer.css'
export default function BuyerWorkspace({ page, id }) {
  let decoded
  try {
    decoded = decodeURIComponent(id || '')
  } catch {
    decoded = ''
  }
  if (page === 'matches') return <Matches role="buyer" />
  if (page === 'overview') return <BuyerDashboard />
  if (page === 'explore') return <ExploreProduce />
  if (page === 'produce') return <BuyerDetails key={decoded} id={decoded} />
  if (page === 'saved') return <SavedListings />
  if (page === 'requirements') return <BuyerRequirements />
  if (page === 'enquiries') return <BuyerEnquiries />
  return (
    <>
      <PageHeading
        eyebrow="Procurement desk"
        title="This page is unavailable."
      />
      <a href="#/buyer/explore" className="underlink">
        Back to Explore Produce
      </a>
    </>
  )
}
